export const SITE_NAME_MIN = 2;
export const SITE_NAME_MAX = 48;
export const SITE_DESCRIPTION_MIN = 20;
export const SITE_DESCRIPTION_MAX = 200;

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
  const description = value.trim();
  if (description.length < SITE_DESCRIPTION_MIN) {
    return `Add at least ${SITE_DESCRIPTION_MIN} characters so people know what to expect.`;
  }
  if (description.length > SITE_DESCRIPTION_MAX) {
    return `Keep the description under ${SITE_DESCRIPTION_MAX} characters.`;
  }
  return null;
}
