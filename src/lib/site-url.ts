export const SITE_NAME_MIN = 2;
export const SITE_NAME_MAX = 48;
export const SITE_DESCRIPTION_MIN = 20;
export const SITE_DESCRIPTION_MAX = 200;
export const SITE_DESCRIPTION_MIN_WORDS = 5;
export const SITE_DESCRIPTION_MIN_QUALITY_WORDS = 4;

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

/** Short words that read as normal copy, not random letter groups. */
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

/** Lowercase words with no vowels that are real units, abbreviations or sounds. */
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

/**
 * Reject keyboard mash: streams of stray single letters, mostly odd two-letter
 * fragments, vowel-free nonsense words or one letter hammered three times.
 */
function looksLikeKeyboardMash(description: string, words: readonly string[]): boolean {
  const rawWords = description.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
  let strayLetters = 0;
  let oddShortWords = 0;
  let vowelFreeWords = 0;
  for (let index = 0; index < rawWords.length; index += 1) {
    const raw = rawWords[index]!;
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

export type DescriptionQuality = {
  ok: boolean;
  wordCount: number;
  uniqueWordCount: number;
  qualityWordCount: number;
  message: string | null;
  hint: string;
};

function descriptionWords(value: string): string[] {
  return value.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
}

/** Check that a description is real, specific copy rather than filler or repeated words. */
export function evaluateDescriptionQuality(value: string): DescriptionQuality {
  const description = value.trim().replace(/\s+/g, " ");
  const words = descriptionWords(description);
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
  const hasPlaceholder = DESCRIPTION_PLACEHOLDER_PATTERNS.some((pattern) =>
    pattern.test(description),
  );
  const hasRepeatedPunctuation = /[!?]{3,}|\.{4,}/.test(description);
  const hasRepeatedWord =
    words.length >= 4 &&
    Math.max(...words.map((word) => words.filter((item) => item === word).length)) >
      Math.ceil(words.length * 0.5);
  const uniqueRatio = words.length > 0 ? uniqueWords.size / words.length : 0;
  const hasKeyboardMash = looksLikeKeyboardMash(description, words);

  let message: string | null = null;
  if (description.length < SITE_DESCRIPTION_MIN) {
    message = `Add at least ${SITE_DESCRIPTION_MIN} characters so people know what to expect.`;
  } else if (description.length > SITE_DESCRIPTION_MAX) {
    message = `Keep the description under ${SITE_DESCRIPTION_MAX} characters.`;
  } else if (hasPlaceholder || hasRepeatedWord || (words.length >= 5 && uniqueRatio < 0.55)) {
    message =
      "Write a real description of your site. Avoid filler, repeated words or placeholder text.";
  } else if (hasKeyboardMash) {
    message =
      "Write a real description of your site. Random letters or keyboard mash are not accepted.";
  } else if (words.length < SITE_DESCRIPTION_MIN_WORDS) {
    message = `Use at least ${SITE_DESCRIPTION_MIN_WORDS} words that explain what the site is and what people can do there.`;
  } else if (hasRepeatedPunctuation) {
    message = "Use normal punctuation instead of repeated marks.";
  } else if (letters.length >= 12 && uppercase / letters.length > 0.7) {
    message = "Write the description in normal sentence case, not all capitals.";
  } else if (qualityWords.size < SITE_DESCRIPTION_MIN_QUALITY_WORDS) {
    message =
      "Use more specific words about what the site does, who it is for or what makes it useful.";
  }

  return {
    ok: message === null,
    wordCount: words.length,
    uniqueWordCount: uniqueWords.size,
    qualityWordCount: qualityWords.size,
    message,
    hint:
      message === null
        ? "Good description. Clear words and enough detail."
        : "Use 5 or more real words that explain what the site does and who it is for.",
  };
}

export function siteHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function siteInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

/** Turn a host like "tiny-site.io" into an editable starter name: "Tiny Site". */
export function titleFromHost(host: string): string {
  const clean = host
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
  const parts = clean.split(".").filter(Boolean);
  const core = parts.length > 1 ? parts[0] : clean;
  if (!core) return "";
  return core
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .slice(0, SITE_NAME_MAX);
}

/** Compare sites without protocol, www, trailing slash, query or hash noise. */
export function canonicalUrlKey(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = url.hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/\.$/, "");
    const path = url.pathname.replace(/\/+$/, "");
    return `${host}${path}`;
  } catch {
    return trimmed.toLowerCase();
  }
}

function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".").map((part) => Number(part));
  if (
    parts.length !== 4 ||
    parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)
  ) {
    return false;
  }
  const [a, b] = parts as [number, number, number, number];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

export type NormalizedUrl = { ok: true; url: string; host: string } | { ok: false; error: string };

export function normalizeSubmissionUrl(input: string): NormalizedUrl {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Paste your site's address to continue." };
  if (/\s/.test(trimmed)) {
    return { ok: false, error: "Web addresses cannot contain spaces." };
  }

  const withScheme = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return {
      ok: false,
      error: "That does not look like a web address. Try https://your-site.com.",
    };
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, error: "Use a public web address that starts with https:// or http://." };
  }
  if (url.username || url.password) {
    return { ok: false, error: "Remove the username or password from the address." };
  }

  const rawHost = url.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !rawHost ||
    rawHost === "localhost" ||
    rawHost.endsWith(".local") ||
    rawHost.endsWith(".internal") ||
    rawHost.endsWith(".localhost") ||
    !rawHost.includes(".") ||
    isPrivateIpv4(rawHost)
  ) {
    return { ok: false, error: "Use a public web address, like https://your-site.com." };
  }

  url.hash = "";
  return { ok: true, url: url.toString(), host: rawHost.replace(/^www\./, "") };
}

export function validateSiteName(value: string): string | null {
  const name = value.trim();
  if (name.length < SITE_NAME_MIN) return "Add a name with at least 2 characters.";
  if (name.length > SITE_NAME_MAX) return `Keep the name under ${SITE_NAME_MAX} characters.`;
  return null;
}

export function validateSiteDescription(value: string): string | null {
  return evaluateDescriptionQuality(value).message;
}
