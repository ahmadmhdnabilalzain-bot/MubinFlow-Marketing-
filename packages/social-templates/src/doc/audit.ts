// The two scripts run inside a designed frame: fit the words to their
// box, then measure what a reader meets (overlaps, edges, screens).
import { COVER_MIN, HIERARCHY, MARGIN, SIZES } from "./types";

/** Places each picture's crop and shrinks the words until they fit. */
export const FIT = (cover: boolean) => `(async () => {
  const out = [], S = ${JSON.stringify(SIZES)};
  await document.fonts.ready;
  for (const img of document.querySelectorAll(".pic img")) {
    await img.decode();
    const b = img.parentElement, [x, y, w, h] = img.dataset.crop
      .split(",").map(Number);
    const W = img.naturalWidth, H = img.naturalHeight;
    const k = Math.max(b.clientWidth / (w * W), b.clientHeight / (h * H));
    const clamp = (v, max) => Math.min(0, Math.max(max, v));
    // a screen is read from its start corner; a photograph is centred
    const screen = b.classList.contains("screen");
    const rtl = document.documentElement.dir === "rtl";
    const left = !screen ? b.clientWidth / 2 - (x + w / 2) * W * k
      : rtl ? b.clientWidth - (x + w) * W * k : -x * W * k;
    const top = !screen ? b.clientHeight / 2 - (y + h / 2) * H * k
      : -y * H * k;
    img.style.width = W * k + "px"; img.style.height = H * k + "px";
    img.style.left = clamp(left, b.clientWidth - W * k) + "px";
    img.style.top = clamp(top, b.clientHeight - H * k) + "px";
    if (b.classList.contains("screen") && k > 1.3) out.push("the screen "
      + "crop is enlarged " + k.toFixed(1) + " times and reads soft: show "
      + "a wider crop or a smaller box");
  }
  const stack = document.querySelector(".stack");
  const lines = [...stack.children];
  const rows = (e) => {
    const cs = getComputedStyle(e);
    return Math.round((e.offsetHeight - parseFloat(cs.paddingBottom))
      / parseFloat(cs.lineHeight));
  };
  const tall = () => lines.reduce((n, e) => n + e.offsetHeight
    + parseFloat(e.style.marginTop || 0), 0);
  const most = { headline: 4, support: 4, kicker: 1, figure: 1 };
  const bad = () => tall() > stack.clientHeight + 2
    || lines.some((e) => e.scrollWidth > e.clientWidth + 2
      || rows(e) > most[e.classList[1]]);
  for (let s = 1; bad() && s > 0.2; s -= 0.02) {
    for (const e of lines) {
      const min = S[e.classList[1]].min;
      e.style.fontSize = Math.max(min, e.dataset.size * s) + "px";
    }
  }
  if (bad()) out.push("the words do not fit their box: give a larger box "
    + "or a smaller size");
  const px = (c) => parseFloat(stack.querySelector(c)?.style.fontSize);
  const head = px(".headline"), sub = px(".support");
  if (${cover} && head < ${COVER_MIN}) out.push("the cover headline had to "
    + "shrink to " + Math.round(head) + " px: give it a larger box");
  if (sub && head < sub * ${HIERARCHY} - 1) out.push("the headline shrank "
    + "too close to the supporting line");
  return out;
})()`;

/** The boxes of every word and mark, and what they must not touch. */
export const MEASURE = `(() => {
  const out = [], rects = [], M = ${MARGIN} - 10;
  const H = document.body.clientHeight;
  const add = (e, name) => {
    const r = document.createRange(); r.selectNodeContents(e);
    const own = [...r.getClientRects()].filter((q) => q.width > 2);
    const hot = e.querySelector(".hot");
    // across from the glyph runs, down from the line box: an Arabic
    // face's content area is far taller than what it draws
    const box = e.getBoundingClientRect();
    if (own.length) rects.push({ name, x: Math.min(...own.map((q) =>
      q.left)), y: box.top, w: Math.max(...own.map((q) => q.right))
      - Math.min(...own.map((q) => q.left)), h: box.height, size:
    parseFloat(getComputedStyle(e)
        .fontSize), colour: getComputedStyle(e).color });
    if (hot) for (const q of hot.getClientRects()) rects.push({ name:
      name + " accent", x: q.left, y: Math.max(q.top, box.top),
      w: q.width, h: Math.min(q.bottom, box.bottom) - Math.max(q.top,
        box.top),
      size: parseFloat(getComputedStyle(e).fontSize),
      colour: getComputedStyle(hot).color });
  };
  for (const e of document.querySelectorAll(".stack .t")) add(e,
    "the " + e.classList[1]);
  const block = (sel, name) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const q = e.getBoundingClientRect();
    const r = { name, x: q.left, y: q.top, w: q.width, h: q.height,
      size: q.height, colour: getComputedStyle(e).color };
    rects.push(r);
    return r;
  };
  const mark = block(".mark", "the wordmark");
  const label = block(".label", "the example label");
  const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
    > 2 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2;
  const words = rects.filter((r) => r !== mark && r !== label);
  for (const r of rects) {
    if (r.x < M || r.x + r.w > 1080 - M || r.y < M - 6
      || r.y + r.h > H - M + 6) out.push(r.name + " leaves the safe area");
  }
  // the words and the mark need air between them, not just no overlap
  const air = (r) => ({ x: r.x - 16, y: r.y - 40, w: r.w + 32,
    h: r.h + 80 });
  for (const a of words) for (const b of [mark, label]) {
    if (b && hit(a, air(b))) out.push(a.name + " crowds " + b.name
      + ": leave 40 px between them");
  }
  if (mark && label && hit(mark, label)) out.push("the label touches the "
    + "wordmark");
  const screen = document.querySelector(".pic.screen");
  if (screen) {
    const q = screen.getBoundingClientRect();
    const box = { x: q.left, y: q.top, w: q.width, h: q.height };
    for (const r of rects) if (hit(r, box)) out.push(r.name + " lies over "
      + "the product screen: keep words and the screen apart");
    const seen = (Math.min(1080, q.right) - Math.max(0, q.left))
      * (Math.min(H, q.bottom) - Math.max(0, q.top));
    if (seen < 1080 * H * 0.2) out.push("the screen shows too little to "
      + "be read: at least a fifth of the frame");
  }
  return { faults: [...new Set(out)], rects };
})()`;

/** The contrast of each word box against the pixels behind it (the
 * page shot with the words hidden): [] when all of them read. */
export const CONTRAST = `async ({ shot, rects }) => {
  const img = new Image(); img.src = shot; await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const lin = (v) => v / 255 <= 0.04045 ? v / 255 / 12.92
    : Math.pow((v / 255 + 0.055) / 1.055, 2.4);
  const lum = (r, gr, b) => 0.2126 * lin(r) + 0.7152 * lin(gr)
    + 0.0722 * lin(b);
  const out = [];
  for (const q of rects) {
    const fg = lum(...q.colour.match(/[\\d.]+/g).slice(0, 3).map(Number));
    const x = Math.max(0, Math.floor(q.x)), y = Math.max(0,
      Math.floor(q.y));
    const w = Math.max(1, Math.min(c.width - x, Math.ceil(q.w)));
    const h = Math.max(1, Math.min(c.height - y, Math.ceil(q.h)));
    const d = g.getImageData(x, y, w, h).data, all = [];
    for (let i = 0; i < d.length; i += 4 * 7) {
      const bg = lum(d[i], d[i + 1], d[i + 2]);
      all.push((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
    }
    all.sort((a, b) => a - b);
    const worst = all[Math.floor(all.length * 0.05)];
    const need = q.size >= 64 ? 3 : 4.5;
    if (worst < need) out.push(q.name + " reads at " + worst.toFixed(1)
      + " to 1 against what is behind it; it needs " + need
      + " (darken the ground, add a scrim or change the tone)");
  }
  return [...new Set(out)];
}`;
