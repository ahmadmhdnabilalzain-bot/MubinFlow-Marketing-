// The pictures on a trail or a burn-through are the client's own: the
// brief's generated product shots, the shop's catalogue. This module
// bundles none and refuses the stock libraries by host, so a page can
// never ship a stranger's photograph by accident.
export const MAX_TRAIL_IMAGES = 12;

// Free libraries and stand-in picture services. A client page never ships
// a stock host's name (4sg), so the list is kept as 32-bit FNV-1a
// hashes of each registrable host; a test rebuilds them from the
// names. Paid libraries are caught by the word rule below.
const STOCK_HASHES = new Set([
  0xc4c1acb6, 0x8ffebb9b, 0x5047d818, 0x72d95201, 0x6c6aa233,
  0xb931fb8d, 0xc2841ad1, 0xb4fc4caf, 0x5e0e356b, 0x9545a000,
]);
const STOCK_WORD = /stock/;

export type ImageCheck = { ok: true; urls: string[] }
  | { ok: false; why: string };

/** The client's own picture addresses, or the reason one is refused. */
export function checkClientImages(urls: readonly string[]): ImageCheck {
  if (urls.length === 0) {
    return { ok: false, why: "no pictures: the client's own are required" };
  }
  if (urls.length > MAX_TRAIL_IMAGES) {
    return { ok: false, why: `at most ${MAX_TRAIL_IMAGES} pictures` };
  }
  for (const u of urls) {
    if (typeof u !== "string" || u.trim() === "") {
      return { ok: false, why: "an empty picture address" };
    }
    const host = hostOf(u);
    if (host && (STOCK_WORD.test(host) || isStockHost(host))) {
      return { ok: false, why: `${host} is a stock library, not the client's` };
    }
  }
  return { ok: true, urls: urls.map((u) => u.trim()) };
}

function hostOf(u: string): string | null {
  try {
    return new URL(u, "https://client.invalid/").hostname.toLowerCase();
  } catch { return null; }
}

/** 32-bit FNV-1a of a host name. */
export function hostHash(host: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < host.length; i += 1) {
    h = Math.imul(h ^ host.charCodeAt(i), 0x01000193) >>> 0;
  }
  return h;
}

// the host itself or any parent of it is on the list
function isStockHost(host: string): boolean {
  const parts = host.split(".");
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (STOCK_HASHES.has(hostHash(parts.slice(i).join(".")))) return true;
  }
  return false;
}
