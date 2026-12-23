// How a profile's lines are compared and divided (LEDGER 4zq, 4yy): one
// fact is one line whatever words it came in, an answer on two products
// is each product's own, and a long statement is kept whole in parts.

/** The most one line of the profile holds; longer is divided. */
export const MARKETING_DOSSIER_LINE = 1200;

export const marketingWords = (s: string) => s.toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** A product's name as it is compared: no brand before it, no case. */
export const marketingProductKey = (name: string) =>
  marketingWords(name.split(/\s[-–—:]\s/).at(-1)!);

export const marketingSpeaksOf = (say: string, product: string) =>
  ` ${marketingWords(say)} `.includes(` ${marketingProductKey(product)} `);

const sentences = (say: string) =>
  say.split(/(?<=[.!?؟])\s+|\n+/).map((s) => s.trim()).filter(Boolean);

/** A statement in parts of at most `room`, cut between sentences, and
 * inside one only between words: nothing is left out. */
export function marketingLines(say: string,
  room = MARKETING_DOSSIER_LINE): string[] {
  const whole = say.trim();
  if (whole.length <= room) return whole ? [whole] : [];
  const out: string[] = [""];
  const put = (part: string) => {
    const last = out.at(-1)!;
    if (last && last.length + part.length + 1 > room) out.push(part);
    else out[out.length - 1] = last ? `${last} ${part}` : part;
  };
  for (const s of sentences(whole)) {
    if (s.length <= room) put(s);
    else for (const w of s.split(/\s+/)) {
      for (let i = 0; i < w.length; i += room) put(w.slice(i, i + room));
    }
  }
  return out.filter(Boolean);
}

export type MarketingDossierPart = { say: string;
  product?: string | undefined; products?: string[] | undefined };

/** An answer that speaks of two of the client's products: split when
 * each sentence is about one, else marked for both by name. */
export function marketingByProduct(say: string,
  products: readonly string[]): MarketingDossierPart[] | null {
  const named = (s: string) =>
    products.filter((p) => marketingSpeaksOf(s, p));
  const all = named(say);
  if (all.length < 2) return null;
  const parts = sentences(say).map((s) => ({ s, of: named(s) }));
  if (parts.some((p) => p.of.length !== 1)) {
    return [{ say: say.trim(), products: all }];
  }
  return all.map((product) => ({ product, say: parts.filter(
    (p) => p.of[0] === product).map((p) => p.s).join(" ") }));
}

// a line that only says who the client is
const WHO = new RegExp("^\\s*(the )?(client|business|company|firm)"
  + "(['’]s)?( name)? is\\b|^[^.;:]{1,80}\\b(has|offers|sells)\\s"
  + "(two|three|four|both)\\s(products|services)\\b", "i");
const NOT = /\b(not|no|never|without|none)\b|n['’]t\b/i;
const FILLER = new Set(("the a an client clients s business company firm "
  + "name is are called named in based of has have offers sells two three "
  + "four both products product services and it its our we").split(" "));

export const marketingSaysWho = (say: string) =>
  WHO.test(say) && !NOT.test(say);

/** What an identity line holds beyond its usual words and the names of
 * products already held. */
export function marketingWhoWords(say: string,
  products: readonly string[]): Set<string> {
  const held = new Set(products.flatMap((p) =>
    marketingProductKey(p).split(" ")));
  return new Set(marketingWords(say).split(" ")
    .filter((w) => w && !FILLER.has(w) && !held.has(w)));
}

/** Whether two lines say one thing: the same words, or two lines of who
 * the client is where one holds all the other does. */
export function marketingSameLine(a: string, b: string,
  products: readonly string[]): boolean {
  if (marketingWords(a) === marketingWords(b)) return true;
  if (!marketingSaysWho(a) || !marketingSaysWho(b)) return false;
  const [x, y] = [marketingWhoWords(a, products),
    marketingWhoWords(b, products)];
  const inside = (s: Set<string>, t: Set<string>) =>
    [...s].every((w) => t.has(w));
  return x.size > 0 && y.size > 0 && (inside(x, y) || inside(y, x));
}
