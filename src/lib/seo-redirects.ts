export const CANONICAL_HOST = "www.base31.org";
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;

// Hosts that serve the same deployment but are not the canonical origin.
const REDIRECT_HOSTS = new Set(["base31.org", "newbase.base31.org"]);

// Old language-prefixed home pages from the earlier site.
const RETIRED_LOCALE_PATHS = new Set(["/es", "/fr", "/pt"]);

/**
 * Maps URL paths retired in the directory redesign to their closest live page.
 * Returns null for paths that should be handled normally.
 */
export function legacyRedirectPath(pathname: string): string | null {
  if (pathname === "/sites" || pathname.startsWith("/sites/")) return "/";
  if (pathname === "/explore" || pathname.startsWith("/explore/")) return "/categories";
  if (pathname === "/our-story" || pathname === "/our-story/") return "/about";
  if (pathname === "/recently-added" || pathname === "/recently-added/") return "/";
  const trimmed =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (RETIRED_LOCALE_PATHS.has(trimmed)) return "/";
  return null;
}

/**
 * Returns the absolute 301 Location for requests that hit a non-canonical host
 * or a retired path, or null when the request should pass through untouched.
 */
export function canonicalRedirectLocation(rawUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const legacy = legacyRedirectPath(url.pathname);
  const wrongHost = REDIRECT_HOSTS.has(url.hostname.toLowerCase());
  if (!legacy && !wrongHost) return null;
  const path = legacy ?? url.pathname;
  const search = legacy ? "" : url.search;
  return `${CANONICAL_ORIGIN}${path}${search}`;
}
