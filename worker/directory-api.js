const VOTER_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CATEGORY_SLUGS = new Set([
  "games",
  "kids",
  "media",
  "ai-tools",
  "design",
  "developer",
  "directories",
  "productivity",
  "wellbeing",
  "reference",
]);

const MAX_VOTES_PER_VOTER = 500;
const MAX_SUBMISSIONS = 1000;
const MAX_SUBMISSIONS_PER_VOTER = 20;
const MAX_URL_LENGTH = 2048;
const NAME_MIN = 2;
const NAME_MAX = 48;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 200;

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
      .map(({ id, name, url, description, category, createdAt }) => ({
        id,
        name,
        url,
        description,
        category,
        createdAt,
      }));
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

    const category = typeof body.category === "string" ? body.category : "";
    if (!CATEGORY_SLUGS.has(category)) {
      return errorResponse("invalid_category", 400);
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

    const submission = {
      id: crypto.randomUUID(),
      siteKey,
      name,
      url,
      description,
      category,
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
