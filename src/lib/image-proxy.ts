const PROXY_PATH = "/api/image";
const SCREENSHOT_PATH = "/api/screenshot";

/** Build a same-origin URL that loads a remote image through the cached proxy route. */
export function proxyImageUrl(sourceUrl: string): string {
  return `${PROXY_PATH}?url=${encodeURIComponent(sourceUrl)}`;
}

export function faviconSourceUrl(host: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

export function faviconFallbackSourceUrl(host: string): string {
  return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
}

export function faviconProxyUrl(host: string, fallback = false): string {
  return proxyImageUrl(fallback ? faviconFallbackSourceUrl(host) : faviconSourceUrl(host));
}

export function screenshotProxyUrl(siteUrl: string): string {
  return `${SCREENSHOT_PATH}?url=${encodeURIComponent(siteUrl)}`;
}

export function avatarProxyUrl(seed: string): string {
  const source = `https://api.dicebear.com/10.x/lorelei/svg?seed=${encodeURIComponent(seed)}&backgroundColor=d1d4f9,b6e3f4,c0aede&radius=50`;
  return proxyImageUrl(source);
}
