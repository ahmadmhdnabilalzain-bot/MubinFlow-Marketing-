// The layout fingerprint (LEDGER 4mt): free, no model. A capture's
// manifest (tools/capture.mjs) gives, per view, the top-level sections
// with their boxes and the pictures in each. From that: for each section
// its kind (hero, grid, split, list, form, media, text, header, footer),
// its height as a share of the page, and the block layout inside it
// (picture columns, where the pictures sit). Colours, logo and words are
// not in it (a form is a band of buttons and no pictures, never a
// word), so a page that keeps a reference's composition and swaps the
// surface has the same fingerprint. Similarity runs 0 to 1.
// A print is an array of section rows [kind, height, columns, side].

const NEAR = { split: ['media'], media: ['split'], grid: ['list'],
  list: ['grid', 'text'], text: ['list', 'form'], form: ['text'] };
const WEIGHTS = { kind: 0.4, height: 0.25, cols: 0.2, side: 0.15 };
/** A pair of sections matches (is named) at this similarity or more. */
export const NAMED_AT = 0.8;

const big = (i) => i.box.w >= 60 && i.box.h >= 60;
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

/** Picture columns: left edges within 8% of the width are one column. */
function columnsOf(imgs, w) {
  const xs = imgs.map((i) => i.box.x).sort((a, b) => a - b);
  let cols = 0;
  let last = -Infinity;
  for (const x of xs) {
    if (x - last > 0.08 * w) cols += 1;
    last = x;
  }
  return cols;
}

/** Where the pictures sit: L, R, C (centre), M (three columns or more),
 * or - for none. */
function sideOf(imgs, cols, w) {
  if (imgs.length === 0) return '-';
  if (cols >= 3) return 'M';
  const mid = imgs.reduce((s, i) => s + i.box.x + i.box.w / 2, 0)
    / imgs.length / w;
  return mid < 0.4 ? 'L' : mid > 0.6 ? 'R' : 'C';
}

function kindOf(s, imgs, cols, w) {
  if (s.role !== 'band') return s.role;
  if (imgs.length === 0) {
    if (s.buttons.length > 0 && s.links.length < 6) return 'form';
    return s.links.length >= 6 ? 'list' : 'text';
  }
  if (imgs.length === 1) return imgs[0].box.w > 0.7 * w ? 'media' : 'split';
  if (cols >= 3) return 'grid';
  if (cols === 2) return imgs.length >= 4 ? 'grid' : 'split';
  return 'list';
}

/** One view's print: a row for each top-level section, in order. */
export function viewPrint(view) {
  const w = view.viewport.w;
  const page = view.pageHeightPx > 0 ? view.pageHeightPx : 1;
  return view.sections.map((s) => {
    const imgs = s.images.filter(big);
    const cols = columnsOf(imgs, w);
    return [kindOf(s, imgs, cols, w), round(s.box.h / page, 3), cols,
      sideOf(imgs, cols, w)];
  });
}

/** A capture's print: the desktop and the phone view. */
export function fingerprintOf(manifest) {
  const of = (size) => {
    const v = manifest.views.find((x) => x.size === size);
    return v ? viewPrint(v) : [];
  };
  return { desktop: of('desktop'), phone: of('phone') };
}

const ratio = (a, b) => (a === b ? 1
  : 1 - Math.min(1, Math.abs(a - b) / Math.max(a, b, 0.02)));

/** How alike two section rows are, 0 to 1. */
export function rowSimilarity(a, b) {
  const kind = a[0] === b[0] ? 1 : (NEAR[a[0]] ?? []).includes(b[0])
    ? 0.4 : 0;
  return WEIGHTS.kind * kind + WEIGHTS.height * ratio(a[1], b[1])
    + WEIGHTS.cols * ratio(a[2], b[2])
    + WEIGHTS.side * (a[3] === b[3] ? 1 : 0);
}

/** The best order-keeping pairing of two views' sections, each pair
 * worth its likeness squared times its mean height; with the pairs. */
function align(a, b) {
  const g = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0));
  const worth = (i, j) => rowSimilarity(a[i], b[j]) ** 2
    * (a[i][1] + b[j][1]) / 2;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      g[i][j] = Math.max(g[i - 1][j], g[i][j - 1],
        g[i - 1][j - 1] + worth(i - 1, j - 1));
    }
  }
  const pairs = [];
  for (let i = a.length, j = b.length; i > 0 && j > 0;) {
    if (g[i][j] === g[i - 1][j]) i -= 1;
    else if (g[i][j] === g[i][j - 1]) j -= 1;
    else {
      pairs.unshift([i - 1, j - 1]);
      i -= 1;
      j -= 1;
    }
  }
  return { total: g[a.length][b.length], pairs };
}

const heights = (v) => v.reduce((s, r) => s + r[1], 0);

/** Two views' similarity, 0 to 1 (0 when either has no sections). */
export function viewSimilarity(a, b) {
  const top = Math.max(heights(a), heights(b));
  return a.length === 0 || b.length === 0 || top === 0 ? 0
    : Math.min(1, align(a, b).total / top);
}

/** Two prints' similarity: the mean of the views both have. */
export function similarity(a, b) {
  const s = ['desktop', 'phone'].filter((k) => a[k].length > 0
    && b[k].length > 0).map((k) => viewSimilarity(a[k], b[k]));
  return s.length === 0 ? 0 : round(s.reduce((x, y) => x + y, 0)
    / s.length, 4);
}

/** The sections that match, by name and place (ours / theirs), at most
 * `max`: "hero 2/2, split 4/5". Desktop view. */
export function matchingSections(a, b, max = 8) {
  return align(a.desktop, b.desktop).pairs
    .filter(([i, j]) => rowSimilarity(a.desktop[i], b.desktop[j])
      >= NAMED_AT).slice(0, max)
    .map(([i, j]) => `${a.desktop[i][0]} ${i + 1}/${j + 1}`).join(', ');
}
