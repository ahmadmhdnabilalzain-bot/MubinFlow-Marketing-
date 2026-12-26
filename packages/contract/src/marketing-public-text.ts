// Text as a reader would see it (LEDGER 5dq): a contact written with
// entities, escapes, tags, odd spaces or "[at]" is the same contact.

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">",
  nbsp: " ", commat: "@", period: ".", hyphen: "-", dash: "-", plus: "+",
  lpar: "(", rpar: ")", sol: "/", quot: '"', ndash: "-", mdash: "-" };

const char = (n: number) => (n <= 0x10ffff ? String.fromCodePoint(n) : "");

const unescape = (s: string) => s
  .replace(/&#x([0-9a-f]+);?/gi, (_, h) => char(parseInt(h, 16)))
  .replace(/&#(\d+);?/g, (_, d) => char(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m)
  .replace(/\\u([0-9a-f]{4})/gi, (_, h) => char(parseInt(h, 16)))
  .replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
    try { return decodeURIComponent(run); } catch { return run; }
  });

const wrapped = (word: string) =>
  new RegExp(`\\s*[\\[({<]\\s*(?:${word})\\s*[\\])}>]\\s*`, "gi");
const SPELT = /([\p{L}\p{N}._+-]+)\s+at\s+([\p{L}\p{M}\p{N}-]+)\s+dot\s+/giu;

const plain = (s: string) => s
  // compatibility forms: wide letters, non-breaking spaces
  .normalize("NFKC")
  // marks that take no room: joiners, direction marks, soft hyphen
  .replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "")
  .replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
    (d) => String(d.charCodeAt(0) & 0xf))
  .replace(wrapped("at|@|آت"), "@").replace(wrapped("dot|\\."), ".")
  .replace(SPELT, "$1@$2.")
  .replace(/[\p{Pd}\u2212]/gu, "-");

const TAG = /<\/?[a-z!][^>]*>/gi;

/** The readings of one text: as written, and with its tags gone (a tag
 * can sit between two words or in the middle of one). */
export function marketingTextReadings(text: string): string[] {
  const t = plain(unescape(unescape(text)));
  const bare = [t.replace(TAG, ""), t.replace(TAG, " ")];
  return [...new Set([t, ...bare.map(plain)])];
}
