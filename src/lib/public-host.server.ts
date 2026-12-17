const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";
const DNS_TIMEOUT_MS = 3000;

type DohResponse = {
  Status?: unknown;
  Answer?: unknown;
};

function parseIPv4(address: string): [number, number, number, number] | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const bytes: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null;
    const value = Number(part);
    if (value < 0 || value > 255) return null;
    bytes.push(value);
  }
  return bytes as [number, number, number, number];
}

function isPublicIPv4(bytes: [number, number, number, number]): boolean {
  const [a, b, c] = bytes;
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;
  if (a === 192 && b === 88 && c === 99) return false;
  if (a === 192 && b === 168) return false;
  if (a === 198 && (b === 18 || b === 19)) return false;
  if (a === 198 && b === 51 && c === 100) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  if (a >= 224) return false;
  return true;
}

function parseIPv6(address: string): number[] | null {
  let text = (address.toLowerCase().split("%")[0] ?? "").trim();
  if (!text || !text.includes(":")) return null;

  // Turn an embedded dotted IPv4 tail (::ffff:127.0.0.1) into two hex groups.
  const lastColon = text.lastIndexOf(":");
  const tail = text.slice(lastColon + 1);
  if (tail.includes(".")) {
    const v4 = parseIPv4(tail);
    if (!v4) return null;
    const high = ((v4[0] << 8) | v4[1]).toString(16);
    const low = ((v4[2] << 8) | v4[3]).toString(16);
    text = `${text.slice(0, lastColon + 1)}${high}:${low}`;
  }

  const halves = text.split("::");
  if (halves.length > 2) return null;
  const parseGroups = (part: string): number[] | null => {
    if (!part) return [];
    const groups: number[] = [];
    for (const group of part.split(":")) {
      if (!/^[0-9a-f]{1,4}$/.test(group)) return null;
      groups.push(Number.parseInt(group, 16));
    }
    return groups;
  };
  const left = parseGroups(halves[0] ?? "");
  if (!left) return null;
  let groups: number[];
  if (halves.length === 2) {
    const right = parseGroups(halves[1] ?? "");
    if (!right) return null;
    const missing = 8 - left.length - right.length;
    if (missing < 1) return null;
    groups = [...left, ...new Array<number>(missing).fill(0), ...right];
  } else {
    if (left.length !== 8) return null;
    groups = left;
  }
  if (groups.length !== 8) return null;

  const bytes: number[] = [];
  for (const group of groups) bytes.push((group >> 8) & 0xff, group & 0xff);
  return bytes;
}

function isPublicIPv6(bytes: number[]): boolean {
  const firstTenZero = bytes.slice(0, 10).every((byte) => byte === 0);
  const mapped = firstTenZero && bytes[10] === 0xff && bytes[11] === 0xff;
  const compatible = bytes.slice(0, 12).every((byte) => byte === 0);
  if (mapped || compatible) {
    const v4: [number, number, number, number] = [
      bytes[12] ?? 0,
      bytes[13] ?? 0,
      bytes[14] ?? 0,
      bytes[15] ?? 0,
    ];
    if (v4.every((byte) => byte === 0)) return false;
    return isPublicIPv4(v4);
  }
  // NAT64 prefixes embed an IPv4 address in the last four bytes.
  if (bytes[0] === 0x00 && bytes[1] === 0x64 && bytes[2] === 0xff && bytes[3] === 0x9b) {
    if (!bytes.slice(4, 12).every((byte) => byte === 0)) return false;
    const v4: [number, number, number, number] = [
      bytes[12] ?? 0,
      bytes[13] ?? 0,
      bytes[14] ?? 0,
      bytes[15] ?? 0,
    ];
    return !v4.every((byte) => byte === 0) && isPublicIPv4(v4);
  }
  // 6to4 addresses embed an IPv4 address in bytes 2 to 5.
  if (bytes[0] === 0x20 && bytes[1] === 0x02) {
    return isPublicIPv4([bytes[2] ?? 0, bytes[3] ?? 0, bytes[4] ?? 0, bytes[5] ?? 0]);
  }
  if ((bytes[0]! & 0xfe) === 0xfc) return false; // unique local fc00::/7
  if (bytes[0] === 0xfe && (bytes[1]! & 0xc0) === 0x80) return false; // link-local fe80::/10
  if (bytes[0] === 0xfe && (bytes[1]! & 0xc0) === 0xc0) return false; // old site-local fec0::/10
  if (bytes[0] === 0xff) return false; // multicast ff00::/8
  if (bytes[0] === 0x20 && bytes[1] === 0x01 && bytes[2] === 0x0d && bytes[3] === 0xb8) {
    return false; // documentation 2001:db8::/32
  }
  if (bytes.slice(0, 8).every((byte, index) => (index === 0 ? byte === 1 : byte === 0))) {
    return false; // discard-only 100::/64
  }
  return true;
}

/** True only for a valid, globally routable IPv4 or IPv6 address. */
export function isPublicIp(address: string): boolean {
  const trimmed = address.trim().replace(/^\[|\]$/g, "");
  const v4 = parseIPv4(trimmed);
  if (v4) return isPublicIPv4(v4);
  const v6 = parseIPv6(trimmed);
  if (v6) return isPublicIPv6(v6);
  return false;
}

async function dohQuery(
  host: string,
  type: "A" | "AAAA",
  fetchImpl: typeof fetch,
): Promise<string[] | null> {
  try {
    const response = await fetchImpl(
      `${DOH_ENDPOINT}?name=${encodeURIComponent(host)}&type=${type}`,
      {
        headers: { Accept: "application/dns-json" },
        signal: AbortSignal.timeout(DNS_TIMEOUT_MS),
      },
    );
    if (!response.ok) return null;
    const payload: unknown = await response.json().catch(() => null);
    if (!payload || typeof payload !== "object") return null;
    const record = payload as DohResponse;
    const answers = Array.isArray(record.Answer) ? record.Answer : [];
    const expectedType = type === "A" ? 1 : 28;
    const addresses: string[] = [];
    for (const answer of answers) {
      if (!answer || typeof answer !== "object") continue;
      const entry = answer as { type?: unknown; data?: unknown };
      if (entry.type !== expectedType || typeof entry.data !== "string") continue;
      addresses.push(entry.data.trim());
    }
    return addresses;
  } catch {
    return null;
  }
}

/**
 * Resolve a hostname to its A and AAAA addresses with Cloudflare DoH. IP
 * literals come back as themselves. Returns null when DNS could not be read.
 */
export async function resolveHostAddresses(
  hostname: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string[] | null> {
  const host = hostname
    .trim()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (!host) return null;
  if (parseIPv4(host) || parseIPv6(host)) return [host];
  const [ipv4, ipv6] = await Promise.all([
    dohQuery(host, "A", fetchImpl),
    dohQuery(host, "AAAA", fetchImpl),
  ]);
  if (ipv4 === null && ipv6 === null) return null;
  return [...(ipv4 ?? []), ...(ipv6 ?? [])];
}

/**
 * Allow a host only when its name and every resolved address are public.
 * Missing answers and failed lookups fail closed.
 */
export async function isPublicHostname(
  hostname: string,
  resolveHost: (hostname: string) => Promise<string[] | null>,
): Promise<boolean> {
  const host = hostname
    .trim()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (!host) return false;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }
  if (parseIPv4(host) || parseIPv6(host)) return isPublicIp(host);
  if (!host.includes(".")) return false;
  let addresses: string[] | null;
  try {
    addresses = await resolveHost(host);
  } catch {
    return false;
  }
  if (!addresses || addresses.length === 0) return false;
  return addresses.every((address) => isPublicIp(address));
}
