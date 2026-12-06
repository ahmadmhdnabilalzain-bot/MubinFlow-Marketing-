// contract: missing. Where card numbers lie in a document. The
// contract is gaining `marketingCardNumberSpans(text, { mode })`; this
// stands in for it, built on the same steps as the contract's
// `marketingLooksLikeCardNumber`: the text is folded (NFKC, invisible
// characters and marks out, every digit made Western) and split into
// groups of digits; neighbouring groups are joined when only a short
// separator lies between; a run of 13 to 19 digits that passes the Luhn
// check is a card number, as is a window of one long group.
// In `document` mode a gap of up to twelve characters that are not
// letters or digits (table bars, many spaces, line breaks) separates
// two groups. A number disguised with words between its groups
// ("41111111. The rest is 11111111.") is deliberately out of scope.

/** Where a card number lies in the original text: [start, end). */
export type MarketingCardSpan = { start: number; end: number };

const INVISIBLE = /[\p{Cf}\p{M}­]/gu;
const ANY_DIGIT = /\p{Nd}/gu;
const UUID_SHAPE = new RegExp("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-"
  + "[0-9a-f]{4}-[0-9a-f]{12}", "gi");
const NEAR = /^[\s\-‐-―−./_,،·]{0,8}$/u;
const DOCUMENT = /^[^\p{L}\p{N}]{0,12}$/u;

function luhn(d: string): boolean {
  let sum = 0, double = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = d.charCodeAt(i) - 48;
    if (double) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}
const card = (d: string) => d.length >= 13 && d.length <= 19 && luhn(d);

function western(ch: string): string {
  const cp = ch.codePointAt(0) as number;
  let v = 0;
  while (/\p{Nd}/u.test(String.fromCodePoint(cp - v - 1))) v++;
  return String(v % 10);
}

/** The folded text, with where each folded character began and ended
 * in the original. */
function fold(text: string) {
  let s = "";
  const from: number[] = [], to: number[] = [];
  let i = 0;
  for (const ch of text) {
    const p = ch.normalize("NFKC").replace(INVISIBLE, "")
      .replace(ANY_DIGIT, western);
    for (const c of p) {
      s += c;
      for (let k = 0; k < c.length; k++) {
        from.push(i); to.push(i + ch.length);
      }
    }
    i += ch.length;
  }
  return { s: s.replace(UUID_SHAPE, (m) => "|".repeat(m.length)),
    from, to };
}

function windowed(g: string): boolean {
  for (let n = 13; n <= 19; n++) {
    for (let i = 0; i + n <= g.length; i++) {
      if (card(g.slice(i, i + n))) return true;
    }
  }
  return false;
}

type Group = { d: string; at: number };

/** The longest card number starting at group `i`: where it ends. */
function runFrom(s: string, gs: Group[], i: number, gap: RegExp) {
  let digits = "", best = -1;
  for (let j = i; j < gs.length; j++) {
    const g = gs[j] as Group, before = j > i ? gs[j - 1] : undefined;
    if (before && !gap.test(s.slice(before.at + before.d.length, g.at))) {
      break;
    }
    digits += g.d;
    if (digits.length > 19) break;
    if (card(digits)) best = j;
  }
  return best;
}

/** The spans of the card numbers in a text, in the order they lie. */
export function marketingCardNumberSpans(
  text: string, options: { mode?: "text" | "document" } = {},
): MarketingCardSpan[] {
  const f = fold(text);
  const gap = options.mode === "document" ? DOCUMENT : NEAR;
  const gs: Group[] = [...f.s.matchAll(/\d+/g)]
    .map((m) => ({ d: m[0], at: m.index ?? 0 }));
  const out: MarketingCardSpan[] = [];
  const span = (a: Group, b: Group) => out.push({
    start: f.from[a.at] as number,
    end: f.to[b.at + b.d.length - 1] as number });
  for (let i = 0; i < gs.length; i++) {
    const g = gs[i] as Group;
    const j = runFrom(f.s, gs, i, gap);
    if (j >= 0) { span(g, gs[j] as Group); i = j; continue; }
    if (g.d.length > 19 && windowed(g.d)) span(g, g);
  }
  return out;
}

/** The text with each span replaced by `mark`. */
export function marketingCardNumberRemove(
  text: string, spans: MarketingCardSpan[], mark: string,
): string {
  let out = text;
  for (const s of [...spans].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, s.start) + mark + out.slice(s.end);
  }
  return out;
}
