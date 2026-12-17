const VOTER_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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
      this.state = (await ctx.storage.get("state")) || { votes: {}, submissions: [] };
    });
  }

  async save() {
    await this.ctx.storage.put("state", this.state);
  }

  getState(voterId) {
    const votes = {};
    for (const [siteUrl, voters] of Object.entries(this.state.votes)) {
      const count = Object.keys(voters).length;
      if (count > 0) votes[siteUrl] = count;
    }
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
    return { votes, submissions, votedUrls, mySubmissionIds };
  }

  async toggleVote(voterId, siteUrl) {
    const existingVoters = this.state.votes[siteUrl] || {};
    let voted;

    if (existingVoters[voterId]) {
      delete existingVoters[voterId];
      voted = false;
      if (Object.keys(existingVoters).length === 0) delete this.state.votes[siteUrl];
    } else {
      const myVotes = Object.values(this.state.votes).filter((voters) => voters[voterId]).length;
      if (myVotes >= MAX_VOTES_PER_VOTER) {
        return errorResponse("vote_limit", 429);
      }
      this.state.votes[siteUrl] = { ...existingVoters, [voterId]: true };
      voted = true;
    }

    await this.save();

    const voters = this.state.votes[siteUrl] || {};
    const votedUrls = Object.keys(this.state.votes).filter((url) => this.state.votes[url][voterId]);
    return json({ ok: true, voted, votes: Object.keys(voters).length, votedUrls });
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
      return json(this.getState(voterId));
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
        return json({ ok: true, service: "base31-directory-api" });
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
