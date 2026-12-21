// The pictures on a trail or a burn-through are the client's own: the
// brief's generated product shots, the shop's catalogue. This module
// bundles none and refuses the stock libraries by host, so a page can
// never ship a stranger's photograph by accident.
export const MAX_TRAIL_IMAGES = 12;

const STOCK_HOSTS = [
  "unsplash.com", "pexels.com", "pixabay.com", "shutterstock.com",
  "gettyimages.com", "istockphoto.com", "adobestock.com",
  "stock.adobe.com", "depositphotos.com", "freepik.com", "picsum.photos",
  "placeholder.com", "placehold.co", "lorempixel.com", "placekitten.com",
];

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
    if (host && STOCK_HOSTS.some((s) => host === s || host.endsWith(`.${s}`))) {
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
