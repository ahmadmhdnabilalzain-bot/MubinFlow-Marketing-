// Finding a card number in free text. One set of steps gives the
// spans; the yes-or-no question is built on them, so they agree.

const UUID_SHAPE = new RegExp("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-"
  + "[0-9a-f]{4}-[0-9a-f]{12}", "gi");
const INVISIBLE = /[\p{Cf}\p{M}­]/gu;
const ANY_DIGIT = /\p{Nd}/u;
const NOTE_GAP = /^[\s\-‐-―−./_,،·]{0,8}$/u;
const DOCUMENT_GAP = /^[^\p{L}\p{N}]{0,12}$/u;

/** Where a card number lies in the original text: `start` is the
 * offset of its first digit, `end` the offset after its last. */
export type MarketingCardSpan = { start: number; end: number };

/** How the text was written: `note` is typed by a person; `document`
 * is extracted from a document or a table. */
export type MarketingCardOptions = { mode?: "note" | "document" };

function luhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** A known issuer's prefix with one of its lengths. */
const ISSUERS: readonly [RegExp, readonly number[]][] = [
  [/^4/, [13, 16, 19]], // Visa
  [/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/, [16]], // Mastercard
  [/^3[47]/, [15]], // American Express
  [/^(30[0-5]|36|3[89])/, [14, 16, 19]], // Diners
  [/^35(2[89]|[3-8])/, [16, 17, 18, 19]], // JCB
  [/^(6011|64[4-9]|65|62)/, [16, 17, 18, 19]], // Discover, UnionPay
  [/^(5018|5020|5038|5893|6304|6759|676[1-3])/, [13, 16, 18, 19]],
];

const card = (d: string) => ISSUERS.some(([p, n]) => p.test(d)
  && n.includes(d.length)) && luhn(d);

/** How a card is written: in one run, or in its usual groups. */
const GROUPINGS = new Set(["4,4,4,4", "4,4,4,4,3", "4,4,4,1", "4,4,4,2",
  "4,4,4,3", "4,6,5",
  "4,6,4"]);
const usual = (sizes: number[]) => sizes.length === 1
  || GROUPINGS.has(sizes.join(","));

/** A UAE IBAN and a tax registration number are never a card. */
const NOT_CARDS = /\bAE[ -]?\d{2}(?:[ -]?\d){19}(?!\d)/gi;

/** The Western value of a decimal digit of any script: the blocks of
 * digits run in tens, so the place in its run is its value. */
function western(ch: string): string {
  const cp = ch.codePointAt(0) as number;
  let v = 0;
  while (ANY_DIGIT.test(String.fromCodePoint(cp - v - 1))) v++;
  return String(v % 10);
}

/** The text as a person would read it, with where each unit came from
 * in the original: NFKC, invisible and combining characters removed,
 * digits of any script made Western, an id in UUID shape set aside. */
type Plain = { t: string; from: number[]; to: number[] };

function fold(text: string): Plain {
  let t = "";
  const from: number[] = [];
  const to: number[] = [];
  let at = 0;
  for (const ch of text) {
    const next = at + ch.length;
    const n = ch.normalize("NFKC").replace(INVISIBLE, "");
    for (const u of n) {
      const w = ANY_DIGIT.test(u) ? western(u) : u;
      for (let k = 0; k < w.length; k++) {
        t += w[k];
        from.push(at);
        to.push(next);
      }
    }
    at = next;
  }
  return setAsideIds({ t, from, to });
}

function setAsideIds(p: Plain): Plain {
  let t = "";
  const from: number[] = [];
  const to: number[] = [];
  let last = 0;
  const put = (a: number, b: number) => {
    for (let i = a; i < b; i++) {
      from.push(p.from[i] as number);
      to.push(p.to[i] as number);
    }
    t += p.t.slice(a, b);
  };
  for (const m of p.t.matchAll(UUID_SHAPE)) {
    const a = m.index ?? 0;
    put(last, a);
    t += "|";
    from.push(p.from[a] as number);
    to.push(p.to[a + m[0].length - 1] as number);
    last = a + m[0].length;
  }
  put(last, p.t.length);
  return { t, from, to };
}

/** The first window of 13 to 19 digits inside one long group that
 * passes, found with running sums so a very long group stays fast. */
function windowIn(group: string): [number, number] | null {
  const k = group.length;
  const dbl = [0];
  const sgl = [0];
  for (let i = 0; i < k; i++) {
    const d = group.charCodeAt(i) - 48;
    const x = d * 2 > 9 ? d * 2 - 9 : d * 2;
    // pair [even, odd]: sums if doubled at even or at odd positions
    dbl.push((dbl[i] as number) + (i % 2 === 0 ? x : d));
    sgl.push((sgl[i] as number) + (i % 2 === 1 ? x : d));
  }
  for (let n = 13; n <= 19; n++) {
    for (let i = 0; i + n <= k; i++) {
      const last = i + n - 1;
      const sums = last % 2 === 0 ? sgl : dbl;
      if (((sums[i + n] as number) - (sums[i] as number)) % 10 === 0
        && card(group.slice(i, i + n))) {
        return [i, n];
      }
    }
  }
  return null;
}

type Group = { d: string; at: number };

function groupsOf(t: string): Group[] {
  return [...t.matchAll(/\d+/g)].map((m) => ({ d: m[0], at: m.index ?? 0 }));
}

function joined(t: string, g: Group[], gap: RegExp): boolean[] {
  return g.map((x, j) => {
    const b = g[j - 1];
    return j > 0 && gap.test(t.slice((b as Group).at + (b as Group).d.length,
      x.at));
  });
}

function merge(spans: MarketingCardSpan[]): MarketingCardSpan[] {
  const out: MarketingCardSpan[] = [];
  for (const s of [...spans].sort((a, b) => a.start - b.start)) {
    const last = out[out.length - 1];
    if (last && s.start < last.end) last.end = Math.max(last.end, s.end);
    else out.push({ ...s });
  }
  return out;
}

/** The spans, in the original text, of every card number found:
 * from its first digit to its last, separators between included. The
 * text is folded (NFKC; format, invisible and combining characters
 * removed; digits of any script made Western) and split into groups
 * of digits. In the default mode two groups are neighbours when only
 * up to eight characters lie between them, white space, `-`, the
 * dashes, the minus sign, `.`, `/`, `_`, `,`, the Arabic comma or the
 * middle dot. In `document` mode any run of up to twelve characters
 * that are not letters or digits separates them (table bars, many
 * spaces, line breaks, brackets). A run of neighbouring groups of 13
 * to 19 digits with a known issuer's prefix and length, in one run or
 * its usual groups, that passes the Luhn check is a card number, and so
 * is such a window inside one group of more than 19. An id in UUID
 * shape and a UAE IBAN are left out. */
export function marketingCardNumberSpans(text: string,
  options: MarketingCardOptions = {}): MarketingCardSpan[] {
  const p = fold(text);
  p.t = p.t.replace(NOT_CARDS, (m) => "|".repeat(m.length));
  const g = groupsOf(p.t);
  const near = joined(p.t, g, options.mode === "document"
    ? DOCUMENT_GAP : NOTE_GAP);
  const found: MarketingCardSpan[] = [];
  const add = (a: number, b: number) => found.push(
    { start: p.from[a] as number, end: p.to[b] as number });
  for (let i = 0; i < g.length; i++) {
    const first = g[i] as Group;
    let digits = "";
    const sizes: number[] = [];
    for (let j = i; j < g.length; j++) {
      const x = g[j] as Group;
      if (j > i && !near[j]) break;
      digits += x.d;
      sizes.push(x.d.length);
      if (digits.length > 19) break;
      if (usual(sizes) && card(digits)) {
        add(first.at, x.at + x.d.length - 1);
        break;
      }
    }
    const w = first.d.length > 19 ? windowIn(first.d) : null;
    if (w) add(first.at + w[0], first.at + w[0] + w[1] - 1);
  }
  return merge(found);
}

/** Whether free text holds a card number: whether any span is found.
 * It guards against a person pasting a card number into a note by
 * accident; it does not catch a deliberate disguise (letters between
 * groups, a number split over two fields). A false refusal of a note
 * is acceptable; a stored card number is not. */
export function marketingLooksLikeCardNumber(text: string,
  options: MarketingCardOptions = {}): boolean {
  return marketingCardNumberSpans(text, options).length > 0;
}
