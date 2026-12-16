// Which item of the web never list each check serves. The ids are
// those of `skills/web-developer/checklists/anti-patterns*.md`; a test
// reads those files and fails if one named here is not there.

/** Bar check id (as `bar/checks.mjs` names it) to never-list items. */
export const BAR_NEVER: Readonly<Record<string, readonly string[]>> = {
  "voids": ["L7"],
  "covered controls": ["L7"],
  "overflow": ["L8"],
  "first frame": ["L8", "T5"],
  "timing": ["L8", "T5", "M6"],
  "states": ["M2", "T2"],
  "type ratio": ["S5"],
  "placeholders": ["I4"],
  "arabic": ["C6"],
  // The font-size count serves the minimum bar, not a never item.
  "font sizes": [],
};

/** The a11y checks of the site judge, grouped. */
export const KEYBOARD_IDS = new Set(["tab-order", "shift-tab-order",
  "focus-trap", "reachable", "focus-visible", "name-and-role",
  "task-complete"]);

export const A11Y_NEVER: Readonly<Record<string, readonly string[]>> = {
  "keyboard": ["T2"],
  "a11y": ["T2", "I4"],
  "reduced motion": ["M5"],
};

export const neverOf = (table: Readonly<Record<string, readonly string[]>>,
  id: string): string[] => [...table[id] ?? []];

// ---- The lint: a page's own markup and CSS against the never list.
// It reads text only (no browser), so a build can be linted at once.
// The palette is passed in as the text of palette.css (LEDGER 4if).

export type NeverFinding = { never: string; rule: string;
  evidence: string };

const find = (never: string, rule: string, evidence: string):
  NeverFinding => ({ never, rule, evidence: evidence.slice(0, 120) });

const GRID3 = /grid-template-columns\s*:\s*repeat\(\s*(?:[3-9]|\d\d)/gi;
const GRID_CLASS = /\bgrid-cols-(?:[3-9]|1\d)\b/g;
const TRACK = "(?:minmax\\([^)]*\\)|[\\d.]+(?:fr|%|px|rem))";
const GRID_LIST = new RegExp(
  `grid-template-columns\\s*:\\s*${TRACK}(?:\\s+${TRACK}){2,}`, "gi");

function gridFindings(src: string): NeverFinding[] {
  const hits = [...src.matchAll(GRID3), ...src.matchAll(GRID_CLASS),
    ...src.matchAll(GRID_LIST)];
  return hits.map((m) => find("L1", "three or more equal columns", m[0]));
}

const SHAPE = /<(?:circle|ellipse|rect|polygon|path|line|polyline)\b/gi;

function svgFindings(html: string): NeverFinding[] {
  const out: NeverFinding[] = [];
  for (const m of html.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) {
    const body = m[0];
    const shapes = body.match(SHAPE)?.length ?? 0;
    const real = /<(?:image|text|foreignObject)\b/i.test(body);
    if (shapes >= 3 && !real) {
      out.push(find("I1", "SVG of bare shapes as imagery", body));
    }
  }
  return out;
}

const CLS = 'class\\s*=\\s*"[^"]*\\b';
const MOCK = new RegExp([
  `${CLS}(?:mock|fake|faux)[-_]?(?:browser|window|dashboard|ui)\\b`,
  `${CLS}(?:browser|window)[-_](?:chrome|frame|bar|dots)\\b`,
  `${CLS}traffic[-_]?lights?\\b`].join("|"), "gi");
const CARDS = new RegExp([
  `${CLS}(?:card|feature|bento|tile)s?[-_]?(?:grid|row|list)\\b`,
  `${CLS}(?:cards|feature[-_]cards)\\b`].join("|"), "gi");
const PILL = new RegExp("(?:button|\\.btn|\\.button|\\.cta)[^{}]*\\{"
  + "[^}]*border-radius\\s*:\\s*(?:999|9999|[1-9]\\d{3,})px", "gi");

function widgetFindings(src: string): NeverFinding[] {
  const mark = (re: RegExp, id: string, rule: string) =>
    [...src.matchAll(re)].map((m) => find(id, rule, m[0]));
  return [...mark(MOCK, "L6", "mock browser or window widget"),
    ...mark(CARDS, "L1", "card grid"),
    ...mark(PILL, "L6", "stock pill button")];
}

const FLUFF = [/learn more/gi, /click here/gi, /read more/gi,
  /اكتشف المزيد/g, /اضغط هنا/g, /اقرأ المزيد/g];

function copyFindings(html: string): NeverFinding[] {
  const out: NeverFinding[] = [];
  const names = [...html.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((m) => m[2]!.replace(/<[^>]*>/g, "").replace(/\s+/g, " ")),
    labels = [...html.matchAll(/aria-label\s*=\s*"([^"]*)"/gi)]
      .map((m) => m[1]!);
  for (const text of [...names, ...labels]) {
    for (const re of FLUFF) {
      re.lastIndex = 0;
      const hit = re.exec(text);
      if (hit) out.push(find("C7", "generic link or button label", hit[0]));
    }
  }
  return out;
}

type Oklch = { l: number; c: number; h: number; a: number };

function fromRgb(r: number, g: number, b: number, a: number): Oklch {
  const lin = (v: number) => v <= 0.04045 ? v / 12.92
    : ((v + 0.055) / 1.055) ** 2.4;
  const [R, G, B] = [lin(r / 255), lin(g / 255), lin(b / 255)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, Bb),
    h: (Math.atan2(Bb, A) * 180 / Math.PI + 360) % 360, a };
}

function parseColour(t: string): Oklch | null {
  const hex = /^#([0-9a-f]{3,8})$/i.exec(t);
  if (hex) {
    let h = hex[1]!;
    if (h.length <= 4) h = [...h].map((x) => x + x).join("");
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return fromRgb(n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1);
  }
  const f = /^(rgba?|hsla?|oklch)\(([^)]*)\)$/i.exec(t);
  if (!f) return null;
  const p = f[2]!.split(/[\s,/]+/).filter(Boolean);
  const num = (v: string | undefined, d = 1) => v === undefined ? d
    : v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v);
  const kind = f[1]!.toLowerCase();
  if (kind === "oklch") return { l: num(p[0]), c: num(p[1]),
    h: num(p[2]), a: num(p[3]) };
  if (kind.startsWith("rgb")) return fromRgb(num(p[0]), num(p[1]), num(p[2]),
    num(p[3]));
  return hslToOklch(num(p[0]), num(p[1]), num(p[2]), num(p[3]));
}

function hslToOklch(h: number, s: number, l: number, a: number): Oklch {
  const k = (n: number) => (n + h / 30) % 12;
  const q = s * Math.min(l, 1 - l);
  const ch = (n: number) =>
    255 * (l - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
  return fromRgb(ch(0), ch(8), ch(4), a);
}

const COLOUR = /#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch)\([^)]*\)/gi;

const close = (x: Oklch, p: Oklch) => Math.abs(x.l - p.l) < 0.012
  && Math.abs(x.c - p.c) < 0.012
  && (p.c < 0.02 || Math.abs((x.h - p.h + 540) % 360 - 180) < 4);

/** Colours in the page that are not in palette.css (LEDGER 4if). */
export function paletteFindings(css: string, paletteCss: string):
  NeverFinding[] {
  const palette = [...paletteCss.matchAll(COLOUR)]
    .map((m) => parseColour(m[0]!)).filter((c): c is Oklch => c !== null);
  const out: NeverFinding[] = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(COLOUR)) {
    const c = parseColour(m[0]);
    if (c === null) continue;
    // A translucent light or shadow is allowed (guide G2, G46).
    const light = c.a < 0.25 && (c.l > 0.95 || c.l < 0.05);
    if (light || palette.some((p) => close(c, p))) continue;
    out.push(find("S2", "colour outside palette.css", m[0]));
  }
  return out;
}

/** Lint a page's markup and CSS (as one text) against the never list. */
export function lintNever(page: string, paletteCss: string):
  NeverFinding[] {
  return [...gridFindings(page), ...svgFindings(page),
    ...widgetFindings(page), ...copyFindings(page),
    ...paletteFindings(page, paletteCss)];
}
