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
const MAKER_URL_MAX = 300;
const LAUNCH_YEAR_MIN = 1990;
// Compute on each request: the Workers runtime clock is not reliable at module startup.
function launchYearMax() {
  return new Date().getFullYear() + 1;
}
const LANGUAGE_VALUES = new Set([
  "English",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Italian",
  "Japanese",
  "Korean",
  "Chinese",
  "Other",
]);
const DESCRIPTION_MIN_WORDS = 5;
const DESCRIPTION_MIN_QUALITY_WORDS = 4;
const DESCRIPTION_STOP_WORDS = new Set([
  "a",
  "about",
  "above",
  "after",
  "again",
  "against",
  "all",
  "also",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "below",
  "between",
  "both",
  "but",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "doing",
  "down",
  "during",
  "each",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "herself",
  "him",
  "himself",
  "his",
  "how",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "itself",
  "just",
  "me",
  "more",
  "most",
  "my",
  "myself",
  "no",
  "nor",
  "not",
  "now",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "ourselves",
  "out",
  "over",
  "own",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "themselves",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "yours",
  "yourself",
  "yourselves",
]);
const DESCRIPTION_FILLER_WORDS = new Set([
  "amazing",
  "anything",
  "awesome",
  "best",
  "check",
  "click",
  "cool",
  "demo",
  "discover",
  "easy",
  "everything",
  "example",
  "explore",
  "find",
  "free",
  "fun",
  "get",
  "good",
  "great",
  "here",
  "home",
  "hub",
  "incredible",
  "just",
  "learn",
  "look",
  "made",
  "make",
  "makes",
  "new",
  "nice",
  "online",
  "page",
  "pages",
  "placeholder",
  "platform",
  "qwerty",
  "really",
  "sample",
  "see",
  "simple",
  "site",
  "sites",
  "something",
  "stuff",
  "test",
  "testing",
  "things",
  "tool",
  "tools",
  "try",
  "ultimate",
  "use",
  "using",
  "visit",
  "web",
  "webpage",
  "webpages",
  "website",
  "websites",
  "world",
]);
const DESCRIPTION_PLACEHOLDER_PATTERNS = [
  /\blorem ipsum\b/i,
  /\b(dolor sit amet|consectetur adipiscing)\b/i,
  /\b(insert|add|write|enter) (a |your )?(description|text|words|summary) here\b/i,
  /^(placeholder|coming soon|under construction|sample( text| description)?|demo( text)?|test( text)?|testing( text)?|hello( world)?|hi there|asdf+|qwerty)[\s.!?-]*$/i,
  /^(this is |a |my |your )?(test|demo|sample|example)( (site|website|web ?site|web ?page|page|app))?$/i,
];

// Keep in sync with the allowlists in evaluateDescriptionQuality (src/lib/site-url.ts).
const DESCRIPTION_SHORT_WORD_ALLOWLIST = new Set([
  "a",
  "am",
  "an",
  "as",
  "at",
  "be",
  "by",
  "do",
  "go",
  "he",
  "if",
  "in",
  "is",
  "it",
  "me",
  "my",
  "no",
  "of",
  "on",
  "or",
  "so",
  "to",
  "up",
  "us",
  "we",
  "ai",
  "ar",
  "db",
  "gb",
  "hz",
  "id",
  "js",
  "kb",
  "kg",
  "km",
  "mb",
  "ml",
  "mm",
  "os",
  "pc",
  "pt",
  "px",
  "ts",
  "tv",
  "ui",
  "ux",
  "vr",
  "vs",
  "2d",
  "3d",
]);
const DESCRIPTION_VOWEL_FREE_ALLOWLIST = new Set([
  "brr",
  "cdn",
  "cm",
  "css",
  "db",
  "dnd",
  "dr",
  "fps",
  "gb",
  "gpt",
  "grr",
  "html",
  "hz",
  "jr",
  "kb",
  "kg",
  "km",
  "llm",
  "mb",
  "ml",
  "mm",
  "mmo",
  "mr",
  "nft",
  "pdf",
  "psst",
  "pt",
  "px",
  "rpg",
  "rss",
  "sdk",
  "seo",
  "shh",
  "sms",
  "sql",
  "sr",
  "ssd",
  "st",
  "svg",
  "tldr",
  "vps",
  "vs",
  "xml",
  "zzz",
]);

function looksLikeKeyboardMash(description, words) {
  const rawWords = description.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
  let strayLetters = 0;
  let oddShortWords = 0;
  let vowelFreeWords = 0;
  for (let index = 0; index < rawWords.length; index += 1) {
    const raw = rawWords[index];
    const word = words[index] ?? raw.toLowerCase();
    if (/^[A-Za-z]$/.test(raw) && !/^[aiyo]$/i.test(raw)) strayLetters += 1;
    if (word.length <= 2 && !/^\d+$/.test(word) && !DESCRIPTION_SHORT_WORD_ALLOWLIST.has(word)) {
      oddShortWords += 1;
    }
    if (
      /^[A-Za-z]+$/.test(raw) &&
      word.length >= 2 &&
      !/[aeiouy]/.test(word) &&
      raw !== raw.toUpperCase() &&
      !DESCRIPTION_VOWEL_FREE_ALLOWLIST.has(word)
    ) {
      vowelFreeWords += 1;
    }
    if (/(\p{L})\1{2,}/u.test(word)) return true;
  }
  if (strayLetters >= 3) return true;
  if (words.length >= 8 && oddShortWords / words.length > 0.3) return true;
  if (words.length >= 5 && vowelFreeWords >= 2 && vowelFreeWords / words.length >= 0.3) {
    return true;
  }
  return false;
}

function isQualityDescription(description) {
  const words = description.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
  const uniqueWords = new Set(words);
  const qualityWords = new Set(
    [...uniqueWords].filter(
      (word) =>
        word.length >= 2 &&
        !/^\d+$/.test(word) &&
        !DESCRIPTION_STOP_WORDS.has(word) &&
        !DESCRIPTION_FILLER_WORDS.has(word),
    ),
  );
  const letters = description.match(/\p{L}/gu) ?? [];
  const uppercase = letters.filter((letter) => letter !== letter.toLowerCase()).length;
  if (DESCRIPTION_PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(description))) return false;
  if (looksLikeKeyboardMash(description, words)) return false;
  if (words.length < DESCRIPTION_MIN_WORDS) return false;
  if (qualityWords.size < DESCRIPTION_MIN_QUALITY_WORDS) return false;
  if (words.length >= 5 && uniqueWords.size / words.length < 0.55) return false;
  if (words.length >= 4) {
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    if (Math.max(...counts.values()) > Math.ceil(words.length * 0.5)) return false;
  }
  if (/[!?]{3,}|\.{4,}/.test(description)) return false;
  if (letters.length >= 12 && uppercase / letters.length > 0.7) return false;
  return true;
}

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
        ({
          id,
          name,
          url,
          description,
          category,
          categories,
          maker,
          makerUrl,
          language,
          launchYear,
          pricing,
          tags,
          createdAt,
        }) => {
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
            ...(makerUrl ? { makerUrl } : {}),
            ...(language ? { language } : {}),
            ...(launchYear !== undefined ? { launchYear } : {}),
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
    if (
      description.length < DESCRIPTION_MIN ||
      description.length > DESCRIPTION_MAX ||
      !isQualityDescription(description)
    ) {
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

    const makerUrlRaw = typeof body.makerUrl === "string" ? body.makerUrl.trim() : "";
    let makerUrl = "";
    if (makerUrlRaw) {
      const normalizedMakerUrl = normalizeHttpUrl(makerUrlRaw);
      if (!normalizedMakerUrl || normalizedMakerUrl.length > MAKER_URL_MAX) {
        return errorResponse("invalid_maker_url", 400);
      }
      makerUrl = normalizedMakerUrl;
    }

    const language = typeof body.language === "string" ? body.language.trim() : "";
    if (language && !LANGUAGE_VALUES.has(language)) {
      return errorResponse("invalid_language", 400);
    }

    const rawLaunchYear = body.launchYear;
    let launchYear;
    if (rawLaunchYear !== undefined && rawLaunchYear !== null && rawLaunchYear !== "") {
      const year =
        typeof rawLaunchYear === "number"
          ? rawLaunchYear
          : typeof rawLaunchYear === "string"
            ? Number(rawLaunchYear.trim())
            : Number.NaN;
      if (!Number.isInteger(year) || year < LAUNCH_YEAR_MIN || year > launchYearMax()) {
        return errorResponse("invalid_launch_year", 400);
      }
      launchYear = year;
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
      ...(makerUrl ? { makerUrl } : {}),
      ...(language ? { language } : {}),
      ...(launchYear !== undefined ? { launchYear } : {}),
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
          ...(submission.makerUrl ? { makerUrl: submission.makerUrl } : {}),
          ...(submission.language ? { language: submission.language } : {}),
          ...(submission.launchYear !== undefined ? { launchYear: submission.launchYear } : {}),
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
