const VOTER_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Keep in sync with LAUNCHED_AT_MS in src/lib/launch-time.ts.
const LAUNCHED_AT_MS = Date.parse("2026-09-20T21:30:38.000Z");
const RANK_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const CATEGORY_SLUGS = new Set([
  "games",
  "quizzes",
  "media",
  "kids",
  "ai-tools",
  "design",
  "photography",
  "printables",
  "developer",
  "directories",
  "community",
  "productivity",
  "finance",
  "wellbeing",
  "local",
  "reference",
]);

const MAX_VOTES_PER_VOTER = 500;
const MAX_SUBMISSIONS = 1000;
const MAX_SUBMISSIONS_PER_VOTER = 20;
const MAX_URL_LENGTH = 2048;
const VOTES_REQUIRED_BEFORE_SUBMIT = 3;
const NAME_MIN = 2;
const NAME_MAX = 48;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 200;
const MAKER_MIN = 2;
const MAKER_MAX = 48;
const EMAIL_MAX = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PRICING_VALUES = new Set(["free", "freemium", "paid"]);
const TAGS_MIN = 2;
const TAGS_MAX = 5;
const TAG_MIN = 2;
const TAG_MAX = 20;
const CATEGORIES_MIN = 1;
const CATEGORIES_MAX = 3;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function errorResponse(code, status) {
  return json({ error: code }, status);
}

function normalizeHttpUrl(raw) {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed || trimmed.length > MAX_URL_LENGTH || /\s/.test(trimmed)) return null;

  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost") ||
    !host.includes(".")
  ) {
    return null;
  }

  url.hash = "";
  return url.toString();
}

function canonicalKey(raw) {
  try {
    const url = new URL(raw);
    const host = url.hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/\.$/, "");
    return `${host}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return raw.trim().toLowerCase();
  }
}

function readVoterId(value) {
  return typeof value === "string" && VOTER_PATTERN.test(value) ? value : null;
}

function readVoteTimestamp(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

function rankWeekIndex(timestamp) {
  const time = Number.isFinite(timestamp) ? timestamp : Date.now();
  return Math.max(0, Math.floor((time - LAUNCHED_AT_MS) / RANK_WEEK_MS));
}

function parseCategories(body) {
  let raw;
  if (Array.isArray(body.categories)) raw = body.categories;
  else if (typeof body.categories === "string") raw = body.categories.split(",");
  else if (typeof body.category === "string") raw = [body.category];
  else raw = [];

  const list = [];
  for (const item of raw) {
    const slug = typeof item === "string" ? item.trim() : "";
    if (!CATEGORY_SLUGS.has(slug)) return null;
    if (!list.includes(slug)) list.push(slug);
  }
  if (list.length < CATEGORIES_MIN || list.length > CATEGORIES_MAX) return null;
  return list;
}

function normalizeStoredCategories(category, categories) {
  const source =
    Array.isArray(categories) && categories.length > 0 ? categories : category ? [category] : [];
  const list = [];
  for (const slug of source) {
    if (typeof slug === "string" && CATEGORY_SLUGS.has(slug) && !list.includes(slug)) {
      list.push(slug);
      if (list.length >= CATEGORIES_MAX) break;
    }
  }
  return list;
}

function parseTags(raw) {
  const parts = [];
  if (typeof raw === "string") parts.push(...raw.split(/[,\n]/));
  else if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string") parts.push(...item.split(/[,\n]/));
    }
  }

  const tags = [];
  const seen = new Set();
  for (const part of parts) {
    const tag = part.trim().replace(/^#+/, "").replace(/\s+/g, " ").toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
    if (tags.length >= TAGS_MAX + 4) break;
  }
  return tags;
}

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export class DirectoryStore {
  constructor(ctx) {
    this.ctx = ctx;
    ctx.blockConcurrencyWhile(async () => {
      const stored = await ctx.storage.get("state");
      const state = stored && typeof stored === "object" ? stored : { votes: {}, submissions: [] };
      let changed = Boolean(stored);
      if (!state.votes || typeof state.votes !== "object" || Array.isArray(state.votes)) {
        state.votes = {};
        changed = true;
      }
      if (!Array.isArray(state.submissions)) {
        state.submissions = [];
        changed = true;
      }
      if (
        !state.closedWeeks ||
        typeof state.closedWeeks !== "object" ||
        Array.isArray(state.closedWeeks)
      ) {
        state.closedWeeks = {};
        changed = true;
      }

      // Older votes were stored as `true`. Keep every vote and place it in the
      // week this migration first runs, so totals stay the same and week 1 of
      // the new ranking starts cleanly.
      const migratedAt = Date.now();
      for (const [siteUrl, voters] of Object.entries(state.votes)) {
        if (!voters || typeof voters !== "object" || Array.isArray(voters)) {
          delete state.votes[siteUrl];
          changed = true;
          continue;
        }
        for (const [voterId, value] of Object.entries(voters)) {
          const timestamp = readVoteTimestamp(value);
          if (timestamp !== null) continue;
          if (value) voters[voterId] = migratedAt;
          else delete voters[voterId];
          changed = true;
        }
        if (Object.keys(voters).length === 0) {
          delete state.votes[siteUrl];
          changed = true;
        }
      }

      this.state = state;
      if (this.freezeClosedWeeks(Date.now())) changed = true;
      if (changed && stored !== undefined) await ctx.storage.put("state", state);
    });
  }

  async save() {
    await this.ctx.storage.put("state", this.state);
  }

  /**
   * Snapshot each finished week once, so a new-week vote or unvote can never
   * rewrite a closed week's standings.
   */
  freezeClosedWeeks(now = Date.now()) {
    const currentWeek = rankWeekIndex(now);
    const pending = {};
    for (const [siteUrl, voters] of Object.entries(this.state.votes)) {
      for (const timestamp of Object.values(voters)) {
        if (typeof timestamp !== "number") continue;
        const week = rankWeekIndex(timestamp);
        if (week >= currentWeek || this.state.closedWeeks[week]) continue;
        pending[week] ||= {};
        pending[week][siteUrl] = (pending[week][siteUrl] || 0) + 1;
      }
    }
    let changed = false;
    for (const [weekKey, totals] of Object.entries(pending)) {
      const week = Number(weekKey);
      const frozen = { ...(this.state.closedWeeks[week] || {}) };
      for (const [siteUrl, count] of Object.entries(totals)) {
        if (!frozen[siteUrl]) frozen[siteUrl] = count;
      }
      this.state.closedWeeks[week] = frozen;
      changed = true;
    }
    return changed;
  }

  getWeeklyVotes(now = Date.now()) {
    this.freezeClosedWeeks(now);
    const weeklyVotes = {};
    for (const [rawWeek, totals] of Object.entries(this.state.closedWeeks)) {
      const week = Number(rawWeek);
      if (!Number.isInteger(week) || week < 0) continue;
      weeklyVotes[week] = { ...totals };
    }
    const currentWeek = rankWeekIndex(now);
    for (const [siteUrl, voters] of Object.entries(this.state.votes)) {
      let count = 0;
      for (const timestamp of Object.values(voters)) {
        if (typeof timestamp === "number" && rankWeekIndex(timestamp) === currentWeek) count += 1;
      }
      if (count > 0) {
        weeklyVotes[currentWeek] ||= {};
        weeklyVotes[currentWeek][siteUrl] = (weeklyVotes[currentWeek][siteUrl] || 0) + count;
      }
    }
    return weeklyVotes;
  }

  getWeekVotedUrls(voterId, week) {
    return Object.keys(this.state.votes).filter((siteUrl) => {
      const timestamp = this.state.votes[siteUrl]?.[voterId];
      return typeof timestamp === "number" && rankWeekIndex(timestamp) === week;
    });
  }

  getState(voterId, now = Date.now()) {
    const votes = {};
    for (const [siteUrl, voters] of Object.entries(this.state.votes)) {
      const count = Object.keys(voters).length;
      if (count > 0) votes[siteUrl] = count;
    }
    const weeklyVotes = this.getWeeklyVotes(now);
    const currentWeek = rankWeekIndex(now);
    const submissions = [...this.state.submissions]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, MAX_SUBMISSIONS)
      .map(
        ({ id, name, url, description, category, categories, maker, pricing, tags, createdAt }) => {
          const list = normalizeStoredCategories(category, categories);
          const primary = list[0] || category;
          return {
            id,
            name,
            url,
            description,
            category: primary,
            ...(list.length > 0 ? { categories: list } : {}),
            ...(maker ? { maker } : {}),
            ...(pricing ? { pricing } : {}),
            ...(Array.isArray(tags) && tags.length > 0 ? { tags } : {}),
            createdAt,
          };
        },
      );
    const votedUrls = Object.keys(this.state.votes).filter(
      (siteUrl) => this.state.votes[siteUrl][voterId],
    );
    const mySubmissionIds = this.state.submissions
      .filter((submission) => submission.voterId === voterId)
      .map((submission) => submission.id);
    return {
      votes,
      weeklyVotes,
      submissions,
      votedUrls,
      weekVotedUrls: this.getWeekVotedUrls(voterId, currentWeek),
      mySubmissionIds,
    };
  }

  async toggleVote(voterId, siteUrl) {
    const now = Date.now();
    const currentWeek = rankWeekIndex(now);
    // Archive any week that ended before this mutation.
    this.freezeClosedWeeks(now);
    const existingVoters = this.state.votes[siteUrl] || {};
    const existingTimestamp = existingVoters[voterId];
    const existingWeek =
      typeof existingTimestamp === "number" ? rankWeekIndex(existingTimestamp) : null;
    let voted;

    if (existingWeek === currentWeek) {
      delete existingVoters[voterId];
      voted = false;
      if (Object.keys(existingVoters).length === 0) delete this.state.votes[siteUrl];
    } else {
      if (!existingTimestamp) {
        const myVotes = Object.values(this.state.votes).filter((voters) => voters[voterId]).length;
        if (myVotes >= MAX_VOTES_PER_VOTER) {
          return errorResponse("vote_limit", 429);
        }
      }
      // A vote from an earlier week stays in that week's archived tally. This
      // visitor can now cast a fresh vote for the open week.
      this.state.votes[siteUrl] = { ...existingVoters, [voterId]: now };
      voted = true;
    }

    await this.save();

    const voters = this.state.votes[siteUrl] || {};
    const votedUrls = Object.keys(this.state.votes).filter((url) => this.state.votes[url][voterId]);
    const weeklyVotes = this.getWeeklyVotes(now);
    const weekVotes = weeklyVotes[currentWeek]?.[siteUrl] || 0;
    return json({
      ok: true,
      voted,
      votes: Object.keys(voters).length,
      votedUrls,
      weekVotedUrls: this.getWeekVotedUrls(voterId, currentWeek),
      week: currentWeek,
      weekVotes,
    });
  }

  async addSubmission(body, voterId) {
    const url = normalizeHttpUrl(body.url);
    if (!url) return errorResponse("invalid_url", 400);

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return errorResponse("invalid_name", 400);
    }

    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
      return errorResponse("invalid_description", 400);
    }

    const categories = parseCategories(body);
    if (!categories) {
      return errorResponse("invalid_category", 400);
    }
    const category = categories[0];

    const maker = typeof body.maker === "string" ? body.maker.trim() : "";
    if (maker.length < MAKER_MIN || maker.length > MAKER_MAX) {
      return errorResponse("invalid_maker", 400);
    }

    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email || email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
      return errorResponse("invalid_email", 400);
    }

    const pricing = typeof body.pricing === "string" ? body.pricing : "";
    if (!PRICING_VALUES.has(pricing)) {
      return errorResponse("invalid_pricing", 400);
    }

    const tags = parseTags(body.tags);
    if (
      tags.length < TAGS_MIN ||
      tags.length > TAGS_MAX ||
      tags.some((tag) => tag.length < TAG_MIN || tag.length > TAG_MAX)
    ) {
      return errorResponse("invalid_tags", 400);
    }

    const siteKey = canonicalKey(url);
    const duplicate = this.state.submissions.find((submission) => submission.siteKey === siteKey);
    if (duplicate) {
      return json({ error: "duplicate", name: duplicate.name }, 409);
    }
    if (this.state.submissions.length >= MAX_SUBMISSIONS) {
      return errorResponse("full", 503);
    }
    if (
      this.state.submissions.filter((entry) => entry.voterId === voterId).length >=
      MAX_SUBMISSIONS_PER_VOTER
    ) {
      return errorResponse("submit_limit", 429);
    }

    const supportVotes = Object.keys(this.state.votes).filter(
      (siteUrl) => this.state.votes[siteUrl][voterId] && canonicalKey(siteUrl) !== siteKey,
    ).length;
    if (supportVotes < VOTES_REQUIRED_BEFORE_SUBMIT) {
      return json(
        { error: "vote_required", required: VOTES_REQUIRED_BEFORE_SUBMIT, votes: supportVotes },
        403,
      );
    }

    const submission = {
      id: crypto.randomUUID(),
      siteKey,
      name,
      url,
      description,
      category,
      categories,
      maker,
      email,
      pricing,
      tags,
      voterId,
      createdAt: Date.now(),
    };
    this.state.submissions.push(submission);
    await this.save();

    return json(
      {
        ok: true,
        submission: {
          id: submission.id,
          name: submission.name,
          url: submission.url,
          description: submission.description,
          category: submission.category,
          categories: submission.categories,
          maker: submission.maker,
          pricing: submission.pricing,
          tags: submission.tags,
          createdAt: submission.createdAt,
        },
      },
      201,
    );
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/state") {
      const voterId = readVoterId(url.searchParams.get("voter"));
      if (!voterId) return errorResponse("invalid_voter", 400);
      const now = Date.now();
      if (this.freezeClosedWeeks(now)) await this.save();
      return json(this.getState(voterId, now));
    }

    if (request.method === "POST" && url.pathname === "/vote") {
      const body = await readJson(request);
      if (!body) return errorResponse("invalid_body", 400);
      const voterId = readVoterId(body.voterId);
      if (!voterId) return errorResponse("invalid_voter", 400);
      const siteUrl = normalizeHttpUrl(body.siteUrl);
      if (!siteUrl) return errorResponse("invalid_url", 400);
      return this.toggleVote(voterId, siteUrl);
    }

    if (request.method === "POST" && url.pathname === "/submit") {
      const body = await readJson(request);
      if (!body) return errorResponse("invalid_body", 400);
      const voterId = readVoterId(body.voterId);
      if (!voterId) return errorResponse("invalid_voter", 400);
      return this.addSubmission(body, voterId);
    }

    return errorResponse("not_found", 404);
  }
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (request.method === "GET" && url.pathname === "/") {
        return json({ ok: true, service: "newbase-directory-api" });
      }
      const id = env.DIRECTORY.idFromName("directory");
      const stub = env.DIRECTORY.get(id);
      return await stub.fetch(request);
    } catch (error) {
      console.error(error);
      return errorResponse("unavailable", 500);
    }
  },
};
