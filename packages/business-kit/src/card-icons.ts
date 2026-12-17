// Inline icons for the card page: 24 x 24, stroked, drawn here (no icon
// font, nothing fetched). Each is decorative: the link beside it
// carries the words.
const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
  'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
  'aria-hidden="true" focusable="false"';
const svg = (d: string) => `<svg ${S}>${d}</svg>`;

export const ICONS = {
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a' +
    '2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  email: svg('<rect x="3" y="5" width="18" height="14" rx="3"/>' +
    '<path d="M3.5 7.5 12 13l8.5-5.5"/>'),
  whatsapp: svg('<path d="M4 20l1.3-4.2A8.5 8.5 0 1 1 8.4 18.8z"/>' +
    '<path d="M9.2 9c0 3 2.8 5.8 5.8 5.8l1-1.6-2-1-.9.8a3.6 3.6 0 0 ' +
    '1-1.6-1.6l.8-.9-1-2z"/>'),
  web: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 ' +
    '2.6 3.6 5.6 3.6 9s-1 6.4-3.6 9c-2.6-2.6-3.6-5.6-3.6-9s1-6.4 3.6-9"/>'),
  map: svg('<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 ' +
    '12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  share: svg('<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 ' +
    '2 0 0 0 2-2v-7"/>'),
  save: svg('<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 ' +
    '14 0M19 8v6M16 11h6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 ' +
    '1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  instagram: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/>' +
    '<circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>'),
  linkedin: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/>' +
    '<path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4' +
    '-2.6s2.1 1 2.1 2.6V16"/>'),
  x: svg('<path d="M5 5l14 14M19 5 5 19"/>'),
  facebook: svg('<path d="M14 21v-8h2.6l.4-3H14V8.2c0-.9.3-1.4 1.5-1.4H' +
    '17V4.1A18 18 0 0 0 14.8 4C12.6 4 11 5.3 11 7.8V10H8.5v3H11v8z"/>'),
  youtube: svg('<rect x="3" y="5.5" width="18" height="13" rx="4"/>' +
    '<path d="M10.5 9.5v5l4-2.5z"/>'),
  tiktok: svg('<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.4 ' +
    '2 3.8 4.5 4"/>'),
} as const;

export type IconId = keyof typeof ICONS;

const seg = (h: string) => h.split("/").map(encodeURIComponent).join("/");

/** Network and handle to a link and an icon; none when unknown. */
export function socialLink(network: string, handle: string):
  { href: string; icon: IconId } | undefined {
  const n = network.toLowerCase().trim(), h = handle.trim();
  const bare = h.replace(/^@/, "");
  const known: [RegExp, IconId, string][] = [
    [/instagram/, "instagram", `https://instagram.com/${seg(bare)}`],
    [/linkedin/, "linkedin", `https://www.linkedin.com/${seg(bare)}`],
    [/^(x|twitter)/, "x", `https://x.com/${seg(bare)}`],
    [/facebook/, "facebook", `https://facebook.com/${seg(bare)}`],
    [/youtube/, "youtube", `https://www.youtube.com/@${seg(bare)}`],
    [/tiktok/, "tiktok", `https://www.tiktok.com/@${seg(bare)}`]];
  if (/^https:\/\/[^\s"<>]+$/.test(h)) {
    const k = known.find(([re]) => re.test(n));
    return { href: h, icon: k ? k[1] : "link" };
  }
  const k = known.find(([re]) => re.test(n));
  return k ? { href: k[2], icon: k[1] } : undefined;
}

/** Map search link for an address. */
export const mapUri = (address: string): string =>
  `https://www.google.com/maps/search/?api=1&query=` +
  encodeURIComponent(address);

/** Two initials, first and last name, for the portrait fallback.
 * Arabic drops the article "ال" and keeps the two letters apart (a ZWNJ
 * between). */
export function initials(name: string): string {
  const arabic = /[\u0600-\u06FF]/.test(name);
  const w = name.trim().split(/\s+/).filter(Boolean).map((x) =>
    arabic && x.length > 3 ? x.replace(/^ال/, "") : x);
  const pick = (x: string | undefined) => Array.from(x ?? "")[0] ?? "";
  const two = w.length > 1 ? [pick(w[0]), pick(w[w.length - 1])] :
    [pick(w[0])];
  return two.join(arabic ? "\u200C" : "").toLocaleUpperCase();
}
