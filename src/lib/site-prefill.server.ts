import { categories, getCategory, type CategorySlug } from "@/data/categories";
import type { PrefillResponse, PrefillSuggestion } from "@/lib/prefill-types";
import { isPublicHostname, resolveHostAddresses } from "@/lib/public-host.server";
import {
  languageFromLocale,
  normalizeTag,
  parseTags,
  TAGS_MAX,
  TAGS_MIN,
  TAG_MAX_LENGTH,
  TAG_MIN_LENGTH,
  validateSubmitterName,
  type SitePricing,
} from "@/lib/submission-fields";
import {
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MIN,
  SITE_NAME_MAX,
  SITE_NAME_MIN,
  titleFromHost,
  validateSiteDescription,
} from "@/lib/site-url";

const PAGE_TIMEOUT_MS = 9000;
const PAGE_MAX_BYTES = 400_000;
const MAX_REDIRECTS = 3;
const AI_TIMEOUT_MS = 12_000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 10;
const RATE_MAX_BUCKETS = 2000;
const USER_AGENT = "Mozilla/5.0 (compatible; base31.org-prefill/1.0; +https://www.base31.org)";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";
const PREFERRED_GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "llama-3.1-8b-instant",
  "llama-3.3-70b-versatile",
];

export type PageMetadata = {
  url: string;
  host: string;
  htmlLang: string;
  title: string;
  description: string;
  siteName: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  keywords: string[];
  author: string;
  headings: string[];
  textSample: string;
  jsonLdName: string;
  jsonLdDescription: string;
  jsonLdCategory: string;
  jsonLdAuthor: string;
  jsonLdPrice?: number;
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  copy: "©",
  reg: "®",
  trade: "™",
  middot: "·",
  bull: "•",
  laquo: "«",
  raquo: "»",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const hex = entity[1]?.toLowerCase() === "x";
      const code = Number.parseInt(hex ? entity.slice(2) : entity.slice(1), hex ? 16 : 10);
      if (Number.isFinite(code) && code > 0 && code < 0x110000) {
        try {
          return String.fromCodePoint(code);
        } catch {
          return " ";
        }
      }
      return match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function cleanText(value: string): string {
  return decodeEntities(value)
    .replace(/\p{Cc}/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const source = tag.replace(/^<\s*meta\b/i, "").replace(/\/?\s*>$/, "");
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    const name = (match[1] ?? "").toLowerCase();
    if (!name || name in attrs) continue;
    attrs[name] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attrs;
}

function splitKeywordList(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    for (const part of value.split(/[,;|]/)) {
      const keyword = cleanText(part).toLowerCase();
      if (keyword.length < 2 || keyword.length > 40 || seen.has(keyword)) continue;
      seen.add(keyword);
      result.push(keyword);
      if (result.length >= 16) return result;
    }
  }
  return result;
}

type JsonLdFacts = {
  name: string;
  description: string;
  category: string;
  keywords: string[];
  author: string;
  price?: number;
};

function collectJsonLd(html: string): JsonLdFacts {
  const facts: JsonLdFacts = {
    name: "",
    description: "",
    category: "",
    keywords: [],
    author: "",
  };

  const addPrice = (value: unknown) => {
    const price =
      typeof value === "number"
        ? value
        : typeof value === "string"
          ? Number(value.replace(/[^0-9.]/g, ""))
          : Number.NaN;
    if (!Number.isFinite(price) || price < 0) return;
    if (facts.price === undefined || price < facts.price) facts.price = price;
  };

  const visit = (node: unknown, depth: number) => {
    if (depth > 6 || node == null) return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item, depth + 1);
      return;
    }
    if (!isRecord(node)) return;

    const name = typeof node["name"] === "string" ? cleanText(node["name"]) : "";
    if (name && !facts.name && name.length <= 120) facts.name = name;

    const description =
      typeof node["description"] === "string" ? cleanText(node["description"]) : "";
    if (description && !facts.description) facts.description = description;

    for (const key of ["applicationCategory", "genre", "category"]) {
      const value = node[key];
      if (typeof value === "string" && value.trim() && !facts.category) {
        facts.category = cleanText(value).replace(/([a-z])([A-Z])/g, "$1 $2");
      }
    }

    const keywords = node["keywords"];
    if (typeof keywords === "string") facts.keywords.push(keywords);
    else if (Array.isArray(keywords)) {
      for (const item of keywords) if (typeof item === "string") facts.keywords.push(item);
    }

    const author = node["author"];
    if (author !== undefined && !facts.author) {
      if (typeof author === "string") facts.author = cleanText(author);
      else if (Array.isArray(author)) {
        const first = author.find((item) => isRecord(item) && typeof item["name"] === "string");
        if (isRecord(first) && typeof first["name"] === "string") {
          facts.author = cleanText(first["name"]);
        }
      } else if (isRecord(author) && typeof author["name"] === "string") {
        facts.author = cleanText(author["name"]);
      }
    }

    const offers = node["offers"];
    const offerList = Array.isArray(offers) ? offers : offers !== undefined ? [offers] : [];
    for (const offer of offerList) {
      if (!isRecord(offer)) continue;
      if (offer["price"] !== undefined) addPrice(offer["price"]);
      if (offer["lowPrice"] !== undefined) addPrice(offer["lowPrice"]);
    }

    if (node["@graph"] !== undefined) visit(node["@graph"], depth + 1);
  };

  const scripts = html.matchAll(
    /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const script of scripts) {
    const raw = (script[1] ?? "")
      .trim()
      .replace(/^<!--|-->$/g, "")
      .trim();
    if (!raw) continue;
    try {
      visit(JSON.parse(raw) as unknown, 0);
    } catch {
      // Malformed JSON-LD is common on the web. Ignore it and use the meta tags.
    }
  }

  return facts;
}

/** Read title, meta tags, JSON-LD and a short text sample from a page's HTML. */
export function parsePageMetadata(html: string, url: string): PageMetadata {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    host = "";
  }

  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  let description = "";
  let ogTitle = "";
  let ogDescription = "";
  let twitterTitle = "";
  let twitterDescription = "";
  let siteName = "";
  let applicationName = "";
  let author = "";
  const rawKeywords: string[] = [];

  for (const tag of metaTags) {
    const attrs = parseAttributes(tag);
    const key = (attrs["property"] ?? attrs["name"] ?? attrs["itemprop"] ?? "")
      .trim()
      .toLowerCase();
    const content = cleanText(attrs["content"] ?? "");
    if (!key || !content) continue;
    if (key === "description" && !description) description = content;
    else if (key === "og:title" && !ogTitle) ogTitle = content;
    else if (key === "og:description" && !ogDescription) ogDescription = content;
    else if (key === "og:site_name" && !siteName) siteName = content;
    else if (key === "twitter:title" && !twitterTitle) twitterTitle = content;
    else if (key === "twitter:description" && !twitterDescription) twitterDescription = content;
    else if (key === "keywords") rawKeywords.push(content);
    else if (key === "author" && !author) author = content;
    else if (key === "article:author" && !author && !/^https?:\/\//i.test(content)) {
      author = content;
    } else if (key === "application-name" && !applicationName) applicationName = content;
  }
  if (!siteName) siteName = applicationName;

  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = cleanText((titleMatch?.[1] ?? "").replace(/<[^>]*>/g, " "));
  const htmlTag = /<html\b[^>]*>/i.exec(html)?.[0] ?? "";
  const langMatch = /\blang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(htmlTag);
  const htmlLang = cleanText(langMatch?.[1] ?? langMatch?.[2] ?? langMatch?.[3] ?? "");

  const jsonLd = collectJsonLd(html);
  const withoutScripts = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ");

  const headings: string[] = [];
  for (const match of withoutScripts.matchAll(/<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const heading = cleanText((match[2] ?? "").replace(/<[^>]*>/g, " "));
    if (heading.length >= 2 && heading.length <= 120 && !headings.includes(heading)) {
      headings.push(heading);
    }
    if (headings.length >= 6) break;
  }

  const textSample = cleanText(
    withoutScripts.replace(/<(nav|footer|header)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " "),
  ).slice(0, 1400);

  return {
    url,
    host,
    htmlLang,
    title,
    description,
    siteName: siteName || jsonLd.name,
    ogTitle,
    ogDescription,
    twitterTitle,
    twitterDescription,
    keywords: splitKeywordList([...rawKeywords, ...jsonLd.keywords]),
    author: author || jsonLd.author,
    headings,
    textSample,
    jsonLdName: jsonLd.name,
    jsonLdDescription: jsonLd.description,
    jsonLdCategory: jsonLd.category,
    jsonLdAuthor: jsonLd.author,
    ...(jsonLd.price !== undefined ? { jsonLdPrice: jsonLd.price } : {}),
  };
}

const CATEGORY_KEYWORDS: Record<CategorySlug, readonly string[]> = {
  games: [
    "game",
    "games",
    "gaming",
    "browser game",
    "browser games",
    "puzzle",
    "puzzles",
    "arcade",
    "sudoku",
    "wordle",
    "maze",
    "rpg",
    "roguelike",
    "platformer",
    "card game",
    "board game",
    "chess",
    "solitaire",
    "trivia game",
    "daily game",
    "play online",
    "play free",
    "clicker",
    "interactive toy",
    "guessing game",
    "word game",
  ],
  quizzes: [
    "quiz",
    "quizzes",
    "personality test",
    "personality quiz",
    "reaction test",
    "reaction time",
    "typing test",
    "iq test",
    "which are you",
    "poll",
    "trivia quiz",
    "self-test",
    "assessment",
  ],
  media: [
    "music",
    "audio",
    "sound",
    "soundboard",
    "song",
    "songs",
    "video player",
    "film",
    "movie",
    "comic",
    "comics",
    "podcast",
    "radio",
    "synth",
    "synthesizer",
    "beat maker",
    "playlist",
    "streaming",
    "animation",
    "meme maker",
  ],
  kids: [
    "kids",
    "children",
    "toddler",
    "preschool",
    "family friendly",
    "coloring",
    "colouring",
    "kids game",
    "kids games",
    "santa",
    "christmas",
    "advent calendar",
    "bedtime story",
  ],
  "ai-tools": [
    "ai",
    "artificial intelligence",
    "chatbot",
    "gpt",
    "llm",
    "ai generator",
    "ai video",
    "ai image",
    "deepfake",
    "voice clone",
    "text to speech",
    "image generator",
    "prompt",
    "machine learning",
  ],
  design: [
    "design",
    "font",
    "fonts",
    "typography",
    "color palette",
    "colour palette",
    "palette",
    "illustration",
    "drawing",
    "portfolio",
    "creative",
    "logo",
    "poster",
    "ui design",
    "css",
    "graphic",
    "art tool",
    "pixel art",
    "meme generator",
    "printable design",
  ],
  photography: [
    "photo",
    "photos",
    "photography",
    "camera",
    "video editing",
    "image editing",
    "photo editing",
    "picture",
    "pictures",
    "background remover",
    "thumbnail",
    "lens",
    "footage",
    "photo frame",
    "screenshot",
  ],
  printables: [
    "printable",
    "printables",
    "print",
    "worksheet",
    "paper craft",
    "craft",
    "planner",
    "coloring page",
    "template",
    "templates",
    "card maker",
    "bingo card",
    "invitation",
  ],
  developer: [
    "developer",
    "developers",
    "code",
    "coding",
    "programming",
    "api",
    "apis",
    "software",
    "github",
    "regex",
    "json",
    "sql",
    "devtool",
    "dev tools",
    "open source",
    "framework",
    "database",
    "server",
    "tech",
    "saas",
    "analytics",
    "monitoring",
    "inspector",
  ],
  directories: [
    "directory",
    "directories",
    "curated",
    "list of",
    "collection of",
    "search engine",
    "hub",
    "catalog",
    "catalogue",
    "index of",
    "browse",
    "find",
    "finder",
    "database of",
    "compare",
  ],
  community: [
    "community",
    "forum",
    "forums",
    "social",
    "share",
    "friends",
    "chat",
    "discussion",
    "message board",
    "network",
    "gift exchange",
    "guestbook",
    "profile",
    "together",
  ],
  productivity: [
    "calculator",
    "converter",
    "generator",
    "planner",
    "timer",
    "stopwatch",
    "notes",
    "todo",
    "to-do",
    "productivity",
    "utility",
    "editor",
    "ocr",
    "tracker",
    "checklist",
    "organize",
    "merge",
    "compress",
    "formatter",
    "reminder",
    "schedule",
    "keyboard",
  ],
  finance: [
    "finance",
    "money",
    "price",
    "pricing",
    "cost",
    "fee",
    "fees",
    "tax",
    "budget",
    "invoice",
    "salary",
    "loan",
    "insurance",
    "crypto",
    "stock",
    "invest",
    "interest",
    "currency",
    "exchange rate",
  ],
  wellbeing: [
    "health",
    "wellbeing",
    "wellness",
    "sleep",
    "meditation",
    "calm",
    "relax",
    "mood",
    "journal",
    "reflection",
    "mental",
    "fitness",
    "habit",
    "breathing",
    "tarot",
    "horoscope",
    "self-care",
    "anxiety",
    "stress",
  ],
  local: [
    "local",
    "city",
    "near me",
    "map",
    "maps",
    "restaurant",
    "restaurants",
    "shop",
    "shops",
    "store",
    "services",
    "repair",
    "course",
    "courses",
    "venue",
    "venues",
    "travel",
    "tourist",
    "directions",
  ],
  reference: [
    "reference",
    "wiki",
    "guide",
    "guides",
    "learn",
    "learning",
    "docs",
    "documentation",
    "archive",
    "history",
    "dictionary",
    "encyclopedia",
    "chart",
    "tutorial",
    "how to",
    "meaning",
    "faq",
    "lookup",
    "checker",
  ],
};

const STOP_TAGS = new Set([
  "home",
  "homepage",
  "home page",
  "welcome",
  "index",
  "website",
  "web",
  "site",
  "webpage",
  "web-page",
  "web-site",
  "official",
  "official-site",
  "page",
  "untitled",
  "document",
  "my-site",
  "my-website",
  "new",
  "best",
  "top",
  "click-here",
  "read-more",
  "login",
  "sign-in",
  "sign-up",
]);

const CATEGORY_FALLBACK_TAGS: Record<CategorySlug, readonly string[]> = {
  games: ["games", "play"],
  quizzes: ["quiz", "fun"],
  media: ["media", "music"],
  kids: ["kids", "family"],
  "ai-tools": ["ai", "tools"],
  design: ["design", "creative"],
  photography: ["photo", "visual"],
  printables: ["printable", "paper"],
  developer: ["tech", "software"],
  directories: ["directory", "curated"],
  community: ["community", "social"],
  productivity: ["tool", "utility"],
  finance: ["money", "calculator"],
  wellbeing: ["wellbeing", "self-care"],
  local: ["local", "guide"],
  reference: ["reference", "guide"],
};

const PATH_STOP_WORDS = new Set([
  "www",
  "com",
  "net",
  "org",
  "app",
  "io",
  "co",
  "dev",
  "site",
  "online",
  "html",
  "htm",
  "php",
  "index",
  "page",
  "en",
  "es",
  "fr",
  "pt",
  "de",
  "play",
  "games",
  "tools",
  "tool",
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countKeyword(haystack: string, keyword: string): number {
  const body = keyword
    .toLowerCase()
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map(escapeRegExp)
    .join("[\\s-]+");
  if (!body) return 0;
  const pattern = new RegExp(`(^|[^a-z0-9])${body}([^a-z0-9]|$)`, "gi");
  return (haystack.match(pattern) ?? []).length;
}

function pickCategories(meta: PageMetadata): CategorySlug[] {
  let path = "";
  try {
    path = new URL(meta.url).pathname.replace(/[/_-]+/g, " ");
  } catch {
    path = "";
  }
  const layers: { text: string; weight: number }[] = [
    {
      text: `${meta.siteName} ${meta.jsonLdName} ${meta.ogTitle} ${meta.twitterTitle} ${meta.title}`.toLowerCase(),
      weight: 4,
    },
    { text: meta.keywords.join(" ").toLowerCase(), weight: 4 },
    { text: `${meta.host.replace(/[-._]+/g, " ")} ${path}`.toLowerCase(), weight: 3 },
    {
      text: `${meta.description} ${meta.ogDescription} ${meta.twitterDescription} ${meta.jsonLdDescription} ${meta.jsonLdCategory}`.toLowerCase(),
      weight: 2,
    },
    { text: meta.headings.join(" ").toLowerCase(), weight: 2 },
    { text: meta.textSample.slice(0, 700).toLowerCase(), weight: 1 },
  ];

  const scored = categories.map((category) => {
    let score = 0;
    for (const keyword of CATEGORY_KEYWORDS[category.slug]) {
      for (const layer of layers) {
        if (!layer.text) continue;
        score += countKeyword(layer.text, keyword) * layer.weight;
      }
    }
    return { slug: category.slug, score };
  });

  const ranked = scored.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);
  const top = ranked[0];
  if (!top) return ["reference"];

  const picked: CategorySlug[] = [top.slug];
  for (const entry of ranked.slice(1)) {
    if (picked.length >= 3) break;
    if (entry.score >= Math.max(3, top.score * 0.45)) picked.push(entry.slug);
  }
  return picked;
}

const GENERIC_TITLES = new Set([
  "home",
  "homepage",
  "home page",
  "welcome",
  "index",
  "official site",
  "official website",
  "website",
  "web app",
  "app",
  "untitled",
  "new tab",
  "start",
  "dashboard",
]);

function clampName(value: string): string {
  let name = cleanText(value)
    .replace(/^[\s|–—\-·•:»]+/, "")
    .replace(/[\s|–—\-·•:»]+$/, "")
    .replace(/[.!?]+$/, "")
    .trim();
  if (name.length > SITE_NAME_MAX) {
    const cut = name.slice(0, SITE_NAME_MAX - 1);
    const space = cut.lastIndexOf(" ");
    name = (space >= 12 ? cut.slice(0, space) : cut).replace(/[\s|–—\-·•:»]+$/, "").trim();
  }
  return name;
}

function titleCandidatesFromPageTitle(value: string): string[] {
  const cleaned = cleanText(value);
  if (!cleaned) return [];
  const parts = cleaned
    .split(/\s+[|–—·»•]\s+|\s+-\s+|\s*:\s+/)
    .map((part) => part.replace(/^(welcome to|home of)\s+/i, "").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [cleaned];
}

function chooseName(meta: PageMetadata): string {
  const fallback = titleFromHost(meta.host) || clampName(meta.host) || "My site";
  const candidates: string[] = [];
  const push = (value: string) => {
    const name = clampName(value);
    if (name.length >= SITE_NAME_MIN && !GENERIC_TITLES.has(name.toLowerCase())) {
      candidates.push(name);
    }
  };

  push(meta.jsonLdName);
  push(meta.siteName);
  for (const raw of [meta.ogTitle, meta.twitterTitle, meta.title]) {
    for (const part of titleCandidatesFromPageTitle(raw)) push(part);
  }
  for (const heading of meta.headings.slice(0, 2)) push(heading);

  const first = candidates[0] ?? clampName(fallback);
  if (first.length >= SITE_NAME_MIN) return first.slice(0, SITE_NAME_MAX);
  return "My site";
}

function truncateText(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const sentenceBreak = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
  );
  if (sentenceBreak >= Math.min(60, max - 60)) {
    return slice.slice(0, sentenceBreak + 1).trim();
  }
  const wordBreak = slice.lastIndexOf(" ");
  const cut = (wordBreak >= Math.floor(max * 0.6) ? slice.slice(0, wordBreak) : slice)
    .replace(/[\s,;:\-–—(]+$/, "")
    .trim();
  return `${cut}…`;
}

function descriptionFromBody(meta: PageMetadata): string {
  let text = cleanText(meta.textSample);
  if (!text) return "";
  const title = cleanText(meta.title);
  if (title && text.toLowerCase().startsWith(title.toLowerCase())) {
    text = text.slice(title.length).trim();
  }
  for (const heading of meta.headings) {
    const clean = cleanText(heading);
    if (clean && text.toLowerCase().startsWith(clean.toLowerCase())) {
      text = text.slice(clean.length).trim();
      break;
    }
  }
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  let result = "";
  for (const sentence of sentences.slice(0, 3)) {
    const next = result ? `${result} ${sentence}` : sentence;
    if (next.length > SITE_DESCRIPTION_MAX) break;
    result = next;
  }
  return result.length >= SITE_DESCRIPTION_MIN ? result : "";
}

function chooseDescription(meta: PageMetadata, name: string): string {
  const candidates = [
    meta.description,
    meta.ogDescription,
    meta.twitterDescription,
    meta.jsonLdDescription,
  ]
    .map((value) => cleanText(value))
    .filter(Boolean);
  const preferred =
    candidates.find((value) => value.length >= 40) ??
    [...candidates].sort((a, b) => b.length - a.length)[0] ??
    "";

  let description = preferred ? truncateText(preferred, SITE_DESCRIPTION_MAX) : "";
  if (description.length < SITE_DESCRIPTION_MIN) {
    const fromBody = descriptionFromBody(meta);
    if (fromBody.length > description.length) {
      description = truncateText(fromBody, SITE_DESCRIPTION_MAX);
    }
  }
  if (description.length < SITE_DESCRIPTION_MIN) {
    const subject = name || titleFromHost(meta.host) || meta.host;
    if (description) {
      const base = `${subject}: ${description.replace(/[.!?…]+$/, "")}.`;
      description =
        base.length >= SITE_DESCRIPTION_MIN ? base : `${base} Visit ${meta.host} to take a look.`;
    } else if (meta.keywords.length > 0) {
      description = `${subject} is a website about ${meta.keywords.slice(0, 3).join(", ")}.`;
    } else {
      description = `${subject} is a website at ${meta.host}.`;
    }
  }
  if (description.length < SITE_DESCRIPTION_MIN) {
    description = `${description.replace(/\s+$/, "")} Visit ${meta.host} to see what it offers.`;
  }
  if (description.length > SITE_DESCRIPTION_MAX) {
    description = truncateText(description, SITE_DESCRIPTION_MAX);
  }
  if (validateSiteDescription(description) !== null) {
    const subject = name || titleFromHost(meta.host) || meta.host;
    const fallbacks = [
      `${subject} offers something new at ${meta.host}. Open the page to see its features and purpose.`,
      `${subject} is a website at ${meta.host}. Open the site in your browser to discover its features and purpose.`,
    ];
    for (const fallback of fallbacks) {
      const candidate = truncateText(fallback, SITE_DESCRIPTION_MAX);
      if (validateSiteDescription(candidate) === null) {
        description = candidate;
        break;
      }
    }
  }
  return description;
}

function toTag(raw: string): string {
  return normalizeTag(raw)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, TAG_MAX_LENGTH)
    .replace(/-+$/g, "");
}

function buildTags(meta: PageMetadata, primary: CategorySlug): string[] {
  const tags: string[] = [];
  const add = (raw: string) => {
    if (tags.length >= TAGS_MAX) return;
    const tag = toTag(raw);
    if (tag.length < TAG_MIN_LENGTH || tag.length > TAG_MAX_LENGTH) return;
    if (STOP_TAGS.has(tag) || tags.includes(tag)) return;
    tags.push(tag);
  };

  for (const keyword of meta.keywords) {
    if (tags.length >= TAGS_MAX) break;
    add(keyword);
  }
  add(primary);

  const hostCore = meta.host.split(".")[0] ?? "";
  if (hostCore.length >= TAG_MIN_LENGTH && hostCore.length <= TAG_MAX_LENGTH) add(hostCore);

  try {
    for (const segment of new URL(meta.url).pathname.split(/[/]+/)) {
      for (const word of segment.split(/[-_]+/)) {
        if (tags.length >= TAGS_MAX) break;
        const normalized = word.toLowerCase();
        if (normalized.length < TAG_MIN_LENGTH || normalized.length > TAG_MAX_LENGTH) continue;
        if (PATH_STOP_WORDS.has(normalized) || /^\d+$/.test(normalized)) continue;
        add(normalized);
      }
    }
  } catch {
    // The URL was already validated, so this only guards against odd inputs.
  }

  for (const fallback of CATEGORY_FALLBACK_TAGS[primary]) add(fallback);
  add("online");
  return tags.slice(0, TAGS_MAX);
}

function detectPricing(meta: PageMetadata): SitePricing | undefined {
  const haystack = [
    meta.title,
    meta.description,
    meta.ogDescription,
    meta.twitterDescription,
    meta.keywords.join(" "),
    meta.headings.join(" "),
    meta.textSample,
    meta.jsonLdCategory,
  ]
    .join(" ")
    .toLowerCase();
  const has = (pattern: RegExp) => pattern.test(haystack);

  if (meta.jsonLdPrice !== undefined) {
    if (meta.jsonLdPrice <= 0) {
      return has(/\b(pro|premium|subscription|upgrade|pricing plans?)\b/) ? "freemium" : "free";
    }
    return has(/\bfree\b/) ? "freemium" : "paid";
  }
  if (
    has(
      /\b(free trial|free plan|free tier|freemium|free version|upgrade to pro|pro plan|premium plan|subscription|pricing plans?|starting at)\b/,
    )
  ) {
    return "freemium";
  }
  if (
    has(/\b(buy now|add to cart|purchase|checkout|paid plan|one-time payment|order now|book now)\b/)
  ) {
    return "paid";
  }
  if (
    has(
      /\b(free|no sign[- ]?up|no account|no login|no download|open source|100% free|free forever)\b/,
    )
  ) {
    return "free";
  }
  return undefined;
}

function chooseMaker(meta: PageMetadata): string | undefined {
  const candidate = cleanText(meta.author || meta.jsonLdAuthor)
    .replace(/^(by|written by|author:)\s+/i, "")
    .trim();
  if (
    !candidate ||
    candidate.length > 48 ||
    /^https?:\/\//i.test(candidate) ||
    candidate.includes("@")
  ) {
    return undefined;
  }
  return validateSubmitterName(candidate) === null ? candidate : undefined;
}

/** Build a complete suggestion from page metadata alone, without any AI call. */
export function buildHeuristicPrefill(meta: PageMetadata): PrefillSuggestion {
  const name = chooseName(meta);
  const description = chooseDescription(meta, name);
  const categories = pickCategories(meta);
  const primary = categories[0] ?? "reference";
  const tags = buildTags(meta, primary);
  const pricing = detectPricing(meta);
  const maker = chooseMaker(meta);
  const language = languageFromLocale(meta.htmlLang);
  return {
    name,
    description,
    categories,
    tags,
    ...(pricing ? { pricing } : {}),
    ...(maker ? { maker } : {}),
    ...(language ? { language } : {}),
  };
}

function readGroqContent(payload: unknown): string {
  if (!isRecord(payload)) return "";
  const choices = payload["choices"];
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const first: unknown = choices[0];
  if (!isRecord(first)) return "";
  const message = first["message"];
  if (!isRecord(message)) return "";
  const content = message["content"];
  return typeof content === "string" ? content : "";
}

function parseJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed.slice(start, end + 1));
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function buildPrefillPrompt(): string {
  const categoryList = categories
    .map((category) => `${category.slug}: ${category.name} (${category.description})`)
    .join("; ");
  return [
    "You fill a website directory submission form using only the page metadata supplied by the user.",
    "Return one JSON object with these keys: name, description, categories, tags, pricing, maker.",
    `name: the site's name, ${SITE_NAME_MIN} to ${SITE_NAME_MAX} characters, plain text.`,
    `description: ${SITE_DESCRIPTION_MIN} to ${SITE_DESCRIPTION_MAX} characters, one or two plain sentences that say what the site is and what a visitor can do there. No hype and no surrounding quotes.`,
    `categories: array of 1 to 3 slugs from this list, best match first: ${categoryList}.`,
    `tags: array of ${TAGS_MIN} to ${TAGS_MAX} lowercase tags, each ${TAG_MIN_LENGTH} to ${TAG_MAX_LENGTH} characters, single words or hyphenated phrases people would search for.`,
    'pricing: one of "free", "freemium", "paid", or "" when the metadata does not make it clear.',
    'maker: the person or team name if the metadata names one, otherwise "".',
    "Do not invent facts that the metadata does not support. Write in English. Output JSON only.",
  ].join("\n");
}

function buildAiUserContent(meta: PageMetadata): string {
  return JSON.stringify({
    url: meta.url,
    title: meta.title,
    ogTitle: meta.ogTitle,
    siteName: meta.siteName,
    metaDescription: meta.description,
    ogDescription: meta.ogDescription,
    keywords: meta.keywords,
    author: meta.author,
    headings: meta.headings.slice(0, 5),
    jsonLd: {
      name: meta.jsonLdName,
      description: meta.jsonLdDescription,
      category: meta.jsonLdCategory,
      ...(meta.jsonLdPrice !== undefined ? { price: meta.jsonLdPrice } : {}),
    },
    pageText: meta.textSample.slice(0, 1200),
  });
}

function mergeAiSuggestion(
  raw: Record<string, unknown>,
  fallback: PrefillSuggestion,
): PrefillSuggestion {
  let name = typeof raw["name"] === "string" ? clampName(raw["name"]) : "";
  if (name.length < SITE_NAME_MIN || name.length > SITE_NAME_MAX) name = fallback.name;

  let description = typeof raw["description"] === "string" ? cleanText(raw["description"]) : "";
  if (description.length > SITE_DESCRIPTION_MAX) {
    description = truncateText(description, SITE_DESCRIPTION_MAX);
  }
  if (description.length < SITE_DESCRIPTION_MIN || validateSiteDescription(description) !== null) {
    description = fallback.description;
  }

  const rawCategories = Array.isArray(raw["categories"])
    ? raw["categories"]
    : typeof raw["categories"] === "string"
      ? [raw["categories"]]
      : [];
  const aiCategories: CategorySlug[] = [];
  for (const value of rawCategories) {
    if (typeof value !== "string") continue;
    const category = getCategory(value.trim().toLowerCase());
    if (category && !aiCategories.includes(category.slug)) aiCategories.push(category.slug);
    if (aiCategories.length >= 3) break;
  }

  const rawTags = raw["tags"];
  const parsedAiTags =
    Array.isArray(rawTags) || typeof rawTags === "string"
      ? parseTags(rawTags as string | unknown[])
      : [];
  const aiTags = parsedAiTags
    .filter((tag) => tag.length >= TAG_MIN_LENGTH && tag.length <= TAG_MAX_LENGTH)
    .slice(0, TAGS_MAX);

  const rawPricing = raw["pricing"];
  const pricing: SitePricing | undefined =
    rawPricing === "free" || rawPricing === "freemium" || rawPricing === "paid"
      ? rawPricing
      : fallback.pricing;

  let maker: string | undefined;
  if (typeof raw["maker"] === "string") {
    const candidate = cleanText(raw["maker"])
      .replace(/^(by|written by|author:)\s+/i, "")
      .trim();
    if (candidate && validateSubmitterName(candidate) === null) maker = candidate;
  }
  if (!maker) maker = fallback.maker;

  return {
    name,
    description,
    categories: aiCategories.length > 0 ? aiCategories : fallback.categories,
    tags: aiTags.length >= TAGS_MIN ? aiTags : fallback.tags,
    ...(pricing ? { pricing } : {}),
    ...(maker ? { maker } : {}),
    ...(fallback.language ? { language: fallback.language } : {}),
  };
}

let cachedGroqModel: string | null = null;

async function resolveGroqModel(apiKey: string, fetchImpl: typeof fetch): Promise<string> {
  const override = process.env["GROQ_MODEL"]?.trim();
  if (override) return override;
  if (cachedGroqModel) return cachedGroqModel;
  try {
    const response = await fetchImpl(GROQ_MODELS_URL, {
      headers: { authorization: `Bearer ${apiKey}`, accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const payload = (await response.json()) as { data?: Array<{ id?: unknown }> };
      const ids = (payload.data ?? [])
        .map((entry) => entry?.id)
        .filter((id): id is string => typeof id === "string");
      const preferred = PREFERRED_GROQ_MODELS.find((model) => ids.includes(model));
      const fallback = ids.find((id) => !/whisper|tts|orpheus|guard|safeguard|embed/i.test(id));
      cachedGroqModel = preferred ?? fallback ?? PREFERRED_GROQ_MODELS[0]!;
      return cachedGroqModel;
    }
  } catch {
    // Fall through to the default model below.
  }
  return PREFERRED_GROQ_MODELS[0]!;
}

async function generateWithGroq(
  meta: PageMetadata,
  fallback: PrefillSuggestion,
  fetchImpl: typeof fetch,
): Promise<PrefillSuggestion | null> {
  const apiKey = process.env["GROQ_API_KEY"]?.trim();
  if (!apiKey) return null;

  const model = await resolveGroqModel(apiKey, fetchImpl);
  const call = (useModel: string, jsonMode: boolean) =>
    fetchImpl(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        model: useModel,
        temperature: 0.3,
        max_tokens: 450,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: buildPrefillPrompt() },
          { role: "user", content: buildAiUserContent(meta) },
        ],
      }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });

  try {
    let response = await call(model, true);
    if (!response.ok && response.status === 400) response = await call(model, false);
    if (!response.ok) return null;
    const payload: unknown = await response.json().catch(() => null);
    const parsed = parseJsonObject(readGroqContent(payload));
    return parsed ? mergeAiSuggestion(parsed, fallback) : null;
  } catch {
    return null;
  }
}

async function readTextLimited(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return (await response.text()).slice(0, maxBytes);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";
  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // The stream is already closed.
    }
  }
  return text + decoder.decode();
}

type ResolveHost = (hostname: string) => Promise<string[] | null>;

async function fetchPageHtml(
  fetchImpl: typeof fetch,
  startUrl: string,
  resolveHost: ResolveHost,
): Promise<{ ok: true; html: string; finalUrl: string } | { ok: false; error: string }> {
  let current = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    let hopHost = "";
    try {
      hopHost = new URL(current).hostname;
    } catch {
      return { ok: false, error: "Use a public web address, like https://your-site.com." };
    }
    // Check DNS on every hop so a public name cannot point at a private address.
    if (!(await isPublicHostname(hopHost, resolveHost))) {
      return {
        ok: false,
        error:
          hop === 0
            ? "Use a public web address, like https://your-site.com."
            : "That site redirects to an address we cannot read.",
      };
    }

    let response: Response;
    try {
      response = await fetchImpl(current, {
        method: "GET",
        redirect: "manual",
        headers: {
          accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
          "user-agent": USER_AGENT,
          "accept-language": "en-US,en;q=0.8",
        },
        signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      });
    } catch {
      return {
        ok: false,
        error: "Could not reach that site. Check the address or fill the details by hand.",
      };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return { ok: false, error: "That site sent us in a loop. Fill the details by hand." };
      }
      let next: string;
      try {
        next = new URL(location, current).toString();
      } catch {
        return { ok: false, error: "That site redirects to an address we cannot read." };
      }
      const normalized = normalizeSubmissionUrl(next);
      if (!normalized.ok) {
        return { ok: false, error: "That site redirects to an address we cannot read." };
      }
      current = normalized.url;
      continue;
    }

    if (!response.ok) {
      return {
        ok: false,
        error:
          response.status === 404
            ? "That page returned not found. Check the address."
            : "That site did not respond properly. Try again or fill the details by hand.",
      };
    }

    const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
    if (contentType && !/html|xml|text\/plain/.test(contentType)) {
      return { ok: false, error: "That link is not a web page we can read." };
    }

    let html: string;
    try {
      html = await readTextLimited(response, PAGE_MAX_BYTES);
    } catch {
      return { ok: false, error: "Could not read that page. Fill the details by hand." };
    }
    if (!html || !/<[a-z!]/i.test(html)) {
      return { ok: false, error: "That page did not return readable HTML." };
    }
    return { ok: true, html, finalUrl: current };
  }
  return { ok: false, error: "That site has too many redirects. Fill the details by hand." };
}

function jsonResponse(payload: PrefillResponse, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export type PrefillHandlerOptions = {
  fetchImpl?: typeof fetch;
  now?: () => number;
  /** Resolve a hostname to its IP addresses for the public-address check (tests override this). */
  resolveHost?: ResolveHost;
};

export function createPrefillHandler(options: PrefillHandlerOptions = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const resolveHost: ResolveHost =
    options.resolveHost ?? ((hostname) => resolveHostAddresses(hostname, fetch));
  const buckets = new Map<string, { count: number; resetAt: number }>();

  const allowRequest = (request: Request): boolean => {
    const headers = request.headers;
    const ip =
      headers.get("cf-connecting-ip") ??
      headers.get("x-real-ip") ??
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const current = now();
    if (buckets.size >= RATE_MAX_BUCKETS) {
      for (const [bucketKey, bucket] of buckets) {
        if (bucket.resetAt <= current) buckets.delete(bucketKey);
      }
      if (buckets.size >= RATE_MAX_BUCKETS) buckets.clear();
    }
    const bucket = buckets.get(ip);
    if (!bucket || bucket.resetAt <= current) {
      buckets.set(ip, { count: 1, resetAt: current + RATE_WINDOW_MS });
      return true;
    }
    if (bucket.count >= RATE_MAX_REQUESTS) return false;
    bucket.count += 1;
    return true;
  };

  return async function handlePrefill(request: Request): Promise<Response> {
    if (request.method.toUpperCase() !== "POST") {
      return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
    }

    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
      return jsonResponse({ ok: false, error: "Cross-site requests are not allowed." }, 403);
    }

    let body: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = await request.json();
      if (isRecord(parsed)) body = parsed;
    } catch {
      body = null;
    }
    if (!body) return jsonResponse({ ok: false, error: "Invalid request." }, 400);

    const normalized = normalizeSubmissionUrl(typeof body["url"] === "string" ? body["url"] : "");
    if (!normalized.ok) return jsonResponse({ ok: false, error: normalized.error }, 400);

    if (!allowRequest(request)) {
      return jsonResponse(
        { ok: false, error: "Too many prefill requests. Wait a minute and try again." },
        429,
      );
    }

    const page = await fetchPageHtml(fetchImpl, normalized.url, resolveHost);
    if (!page.ok) return jsonResponse({ ok: false, error: page.error }, 422);

    try {
      const metadata = parsePageMetadata(page.html, page.finalUrl);
      if (!metadata.host) metadata.host = normalized.host;
      const heuristic = buildHeuristicPrefill(metadata);
      const metadataOnly = body["metadataOnly"] === true;
      const ai = metadataOnly ? null : await generateWithGroq(metadata, heuristic, fetchImpl);
      return jsonResponse({ ok: true, source: ai ? "ai" : "metadata", fields: ai ?? heuristic });
    } catch {
      return jsonResponse(
        { ok: false, error: "Could not prefill that site right now. Try again." },
        500,
      );
    }
  };
}

export const handlePrefillRequest = createPrefillHandler();
