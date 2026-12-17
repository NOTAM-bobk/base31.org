const DEFAULT_BASE31_SUBMIT_URL =
  "https://base31-directory-counter.sawyerbobk563.workers.dev/request-url";
const DEFAULT_GITHUB_REPO = "NOTAM-bobk/base31";
const DEFAULT_GITHUB_BRANCH = "main";
const SUBMISSIONS_PATH = "config/submissions.json";
const WORKER_TIMEOUT_MS = 6000;
const GITHUB_TIMEOUT_MS = 5000;
const GITHUB_MAX_ATTEMPTS = 3;

export type Base31PublishInput = {
  name: string;
  url: string;
  description: string;
  tags?: string[] | undefined;
};

export type Base31PublishResult = {
  published: boolean;
  via: "github" | "worker" | "none";
};

export type PublishOptions = {
  fetchImpl?: typeof fetch;
  now?: () => Date;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Match the base31.org Worker's dedupe rule: full URL, no hash, no trailing slash. */
function normalizeRepoUrl(value: string): string {
  try {
    const parsed = new URL(value);
    parsed.hash = "";
    return parsed.href.replace(/\/$/, "");
  } catch {
    return value.trim();
  }
}

function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64Utf8(value: string): string {
  const binary = atob(value.replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new TextDecoder().decode(bytes);
}

function base31SubmitUrl(): string {
  return process.env["BASE31_SUBMIT_URL"]?.trim() || DEFAULT_BASE31_SUBMIT_URL;
}

function publishTags(input: Base31PublishInput): string[] {
  return input.tags && input.tags.length > 0 ? input.tags : ["website"];
}

/**
 * Send the listing to the base31.org directory Worker. That Worker stores it
 * in its KV directory (so base31.org shows it right away) and also tries to
 * commit it to config/submissions.json on GitHub. It allows three requests per
 * hour per caller, so a 429 here is expected during a busy hour.
 */
async function postToBase31Worker(
  input: Base31PublishInput,
  fetchImpl: typeof fetch,
): Promise<boolean> {
  try {
    const response = await fetchImpl(base31SubmitUrl(), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        url: input.url,
        title: input.name,
        note: input.description,
        tags: publishTags(input),
      }),
      signal: AbortSignal.timeout(WORKER_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Commit the listing to `config/submissions.json` in NOTAM-bobk/base31 with the
 * GitHub Contents API. This is the guaranteed path: it does not depend on the
 * base31.org Worker's rate limit or on its best-effort background commit.
 * Needs a `GITHUB_TOKEN` with contents read and write access to that repo.
 */
async function commitToGithub(
  input: Base31PublishInput,
  fetchImpl: typeof fetch,
  now: () => Date,
): Promise<boolean> {
  const token = process.env["GITHUB_TOKEN"]?.trim();
  if (!token) return false;
  const repo = process.env["BASE31_GITHUB_REPO"]?.trim() || DEFAULT_GITHUB_REPO;
  const branch = process.env["BASE31_GITHUB_BRANCH"]?.trim() || DEFAULT_GITHUB_BRANCH;
  const endpoint = `https://api.github.com/repos/${repo}/contents/${SUBMISSIONS_PATH}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "base31.org-directory",
    "Content-Type": "application/json",
  };

  for (let attempt = 0; attempt < GITHUB_MAX_ATTEMPTS; attempt += 1) {
    let existing: Response;
    try {
      existing = await fetchImpl(`${endpoint}?ref=${encodeURIComponent(branch)}`, {
        headers,
        signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
      });
    } catch {
      return false;
    }
    if (!existing.ok) return false;

    const body: unknown = await existing.json().catch(() => null);
    if (!isRecord(body) || typeof body["sha"] !== "string") return false;

    let list: Record<string, unknown>[] = [];
    if (typeof body["content"] === "string") {
      try {
        const parsed: unknown = JSON.parse(decodeBase64Utf8(body["content"]));
        if (!Array.isArray(parsed)) return false;
        list = parsed.filter(
          (entry): entry is Record<string, unknown> =>
            isRecord(entry) && typeof entry["url"] === "string",
        );
      } catch {
        return false;
      }
    }

    const normalized = normalizeRepoUrl(input.url);
    if (list.some((entry) => normalizeRepoUrl(String(entry["url"])) === normalized)) {
      return true;
    }

    list.push({
      name: input.name,
      url: input.url,
      tags: publishTags(input),
      addedAt: now().toISOString().slice(0, 10),
    });

    let response: Response;
    try {
      response = await fetchImpl(endpoint, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: `Add submitted URL: ${input.name}`,
          content: encodeBase64Utf8(`${JSON.stringify(list, null, 2)}\n`),
          branch,
          sha: body["sha"],
        }),
        signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
      });
    } catch {
      return false;
    }
    if (response.ok) return true;
    // Somebody else committed while we were editing the list. Read it again.
    if (response.status !== 409 && response.status !== 422) return false;
  }
  return false;
}

/**
 * Publish a listing to base31.org. The GitHub commit runs first-class when
 * `GITHUB_TOKEN` is set, while the base31.org Worker gets the listing for its
 * live KV directory in parallel. A failed publish never fails the visitor's
 * submission in this directory.
 */
export async function publishToBase31(
  input: Base31PublishInput,
  options: PublishOptions = {},
): Promise<Base31PublishResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());
  const [githubOk, workerOk] = await Promise.all([
    commitToGithub(input, fetchImpl, now),
    postToBase31Worker(input, fetchImpl),
  ]);
  if (githubOk) return { published: true, via: "github" };
  if (workerOk) return { published: true, via: "worker" };
  return { published: false, via: "none" };
}
