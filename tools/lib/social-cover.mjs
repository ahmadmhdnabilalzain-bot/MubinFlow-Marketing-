// The cover of a client whose product lives on a screen: the product
// itself, never a symbol of it (LEDGER 4zb). Real cards cut from the
// client's own filed screens stand round one lit loop, in the order the
// piece tells its story. Drawn by code from true pictures, so nothing in
// a screen is invented, and nothing is paid for.
import { createRequire } from 'node:module';
import { oneCard } from './whole-crop.mjs';
import { wholeBand } from './screen-bands.mjs';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const W = 1080, H = 1350;
const ASKED = /^product:\s*([a-z0-9, -]+)$/i;
const RING = { x: 540, y: 1062, rx: 492, ry: 196 };
const CLEAR = 560; // the cards stand below this
const NOTE = 1306; // the foot of the example line

/** Where each card stands, front first, by how many there are:
 * { x, foot, w, turn, dim }: its middle, its foot, its width, how far it
 * turns to the middle and how much the distance darkens it. */
const PLACES = {
  3: [{ x: 346, foot: 1206, w: 540, turn: 11, dim: 0 },
    { x: 800, foot: 1090, w: 430, turn: -16, dim: 0.06 },
    { x: 430, foot: 846, w: 340, turn: 9, dim: 0.14 }],
  4: [{ x: 332, foot: 1206, w: 520, turn: 12, dim: 0 },
    { x: 812, foot: 1120, w: 420, turn: -17, dim: 0.05 },
    { x: 756, foot: 858, w: 336, turn: -11, dim: 0.13 },
    { x: 322, foot: 872, w: 320, turn: 12, dim: 0.13 }],
};

/** The screens a cover asks for, in its order: ids, or null when the
 * picture is a scene to be photographed. */
export const coverIds = (picture) => ASKED.exec(picture?.trim() ?? '')?.[1]
  .split(',').map((s) => s.trim()).filter(Boolean) ?? null;

/** Why this cover cannot be made of the client's screens. */
export function coverFaults(picture, screens) {
  const ids = coverIds(picture);
  if (!ids) return []; // a scene, as most first pictures are
  const known = screens.map((s) => s.id);
  const strange = ids.filter((id) => !known.includes(id));
  return [...(strange.length ? [`picture names no filed screen: ${
    strange.join(', ')}; choose from ${known.join(', ')}`] : []),
  ...(PLACES[ids.length] ? [] : ['picture "product:" shows three or four '
    + 'screens, in the order of the story'])];
}

/** One card of a screen as a picture: { src, ratio }. An Arabic screen
 * is laid out mirrored, and so is the place of its card. */
async function cardOf(of, lang) {
  const ar = lang === 'ar' && Boolean(of.fileAr);
  const screen = ar ? { ...of, file: of.fileAr, name: of.nameAr } : of;
  const { width, height } = await sharp(screen.file).metadata();
  const [x, y, w, h] = screen.card ?? [0, 0.2, 1, 0.2];
  const asked = { left: Math.round((ar ? 1 - x - w : x) * width),
    top: Math.round(y * height),
    width: Math.round(w * width), height: Math.round(h * height) };
  const band = await wholeBand(screen.file, asked) ?? asked;
  const box = await oneCard(screen.file, band) ?? band;
  const { left, top } = box;
  const png = await sharp(screen.file).extract({ left, top,
    width: box.width, height: box.height }).png().toBuffer();
  return { name: screen.name ?? '',
    src: `data:image/png;base64,${png.toString('base64')}`,
    ratio: box.height / box.width };
}

// a screen's name and label are words on the page, never markup
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

// lying on the floor, brighter where it comes nearest
const ring = (accent) => {
  const { x, y, rx, ry } = RING;
  const line = (more) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${
    ry}" fill="none" stroke="url(#near)" ${more}/>`;
  return `<svg width="${W}" height="${H}"><defs>
<linearGradient id="near" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${accent}" stop-opacity=".35"/>
<stop offset="1" stop-color="${accent}"/></linearGradient>
<filter id="g" x="-20%" y="-60%" width="140%" height="220%">
<feGaussianBlur stdDeviation="20"/></filter></defs>${
  line('stroke-width="20" opacity=".5" filter="url(#g)"')}${
  line('stroke-width="6"')}</svg>`;
};

function card(c, p) {
  const h = Math.round(p.w * c.ratio);
  const at = `left:${p.x - p.w / 2}px;top:${p.foot - h}px;`
    + `width:${p.w}px;height:${h}px`;
  const lean = `transform:perspective(1500px) rotateY(${p.turn}deg)`;
  const [x, name] = [p.x - p.w / 2, c.name ? `<b style="left:${
    p.x - p.w / 2 + 6}px;top:${p.foot - h - 44}px;opacity:${1 - p.dim * 2}">${
    esc(c.name)}</b>` : ''];
  return `${name}<div class="floor" style="left:${p.x - p.w * 0.46}px;top:${
    p.foot - 16}px;width:${p.w * 0.92}px"></div>
<div class="card" style="${at};${lean}"><img src="${c.src}">
<i style="opacity:${p.dim}"></i></div>
<div class="card low" style="left:${x}px;top:${p.foot + 6}px;`
    + `width:${p.w}px;height:${h}px;${lean} scaleY(-1)"><img src="${
      c.src}"></div>`;
}

// Arabic is read from the right: the story starts there
const mirror = (p) => ({ ...p, x: W - p.x, turn: -p.turn });

const page = (cards, places, { ground, accent, ink, note, rtl }) =>
  `<!doctype html>
<style>
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;
background:radial-gradient(900px 420px at 50% 74%,#2a3240 0,transparent 72%),
linear-gradient(${ground} 0 52%,#0b0e13 100%)}
svg,.card,.floor,b,p{position:absolute}
b,p{font:500 25px Inter,sans-serif;color:${ink}}
p{${rtl ? 'right' : 'left'}:72px;top:${NOTE - 26}px;font-size:24px;
font-weight:400;opacity:.72}
svg{left:0;top:0}
.card{border-radius:18px;overflow:hidden;
box-shadow:0 34px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.14)}
.card img{width:100%;display:block}
.card i{position:absolute;inset:0;background:${ground}}
.low{box-shadow:none;opacity:.13;
-webkit-mask-image:linear-gradient(transparent 78%,#000)}
.floor{height:44px;border-radius:50%;background:#000;opacity:.7;
filter:blur(18px)}</style>${ring(accent)}${
  // the far cards first, so the near ones stand before them
  cards.map((c, i) => [c, places[i]]).sort((a, b) => a[1].foot - b[1].foot)
    .map(([c, p]) => card(c, p)).join('')}<p dir="${
  rtl ? 'rtl' : 'ltr'}">${esc(note)}</p>`;

const COLOURS = { ground: '#10151C', accent: '#F7C948', ink: '#F4F6F8' };

// made-up data is said to be so on the cover too
const noteOf = (brand, lang) => brand.screens.find((s) => s.label)
  ?.label?.[lang] ?? '';

/** What the designer is told the picture is. */
export const coverShows = (picture) => (coverIds(picture)
  ? 'the product itself: real cards of its screens standing round one lit '
    + 'loop' : picture);

export const coverTold = (picture) => (coverIds(picture)
  ? `${coverShows(picture)}, each named, in the order of the story, with `
    + 'the example line '
    + 'at the foot. Frame 1 shows it whole, edge to edge, uncropped and '
    + `with no scrim, and its words end above y ${CLEAR}. It stands on `
    + 'frame 1 alone' : picture);

/** A product cover is shown whole: its names and its example line stand
 * at its edges. */
export function wholeCover(doc, picture) {
  if (!coverIds(picture) || !Array.isArray(doc?.frames)) return doc;
  return { ...doc, frames: doc.frames.map((f, i) => {
    if (i || f?.picture?.source !== 'photo') return f;
    const { crop: _c, scrim: _s, ...rest } = f.picture;
    return { ...f, picture: { ...rest, asIs: true, radius: 0,
      box: { x: 0, y: 0, w: W, h: H } } };
  }) };
}

/** The cover drawn by a browser of its own. */
export async function drawCover(picture, brand, lang = 'en') {
  const t = await import(new URL(
    '../../packages/social-templates/src/index.ts', import.meta.url).href);
  const browser = await t.marketingLaunch();
  try {
    return { bytes: await productCover({ picture, brand, browser, lang }),
      standIn: false };
  } finally { await browser.close(); }
}

/** The cover as PNG bytes. `browser` is a Playwright browser. */
export async function productCover({ picture, brand, browser,
  lang = 'en' }) {
  const by = new Map(brand.screens.map((s) => [s.id, s]));
  const cards = await Promise.all(coverIds(picture)
    .map((id) => cardOf(by.get(id), lang)));
  const at = await browser.newPage({ viewport: { width: W, height: H },
    deviceScaleFactor: 2 });
  try {
    const rtl = lang === 'ar';
    const places = PLACES[cards.length];
    await at.setContent(page(cards, rtl ? places.map(mirror) : places, {
      ...COLOURS, ...brand.colours, rtl, note: noteOf(brand, lang) }));
    await at.evaluate(() => document.fonts.ready);
    return await at.screenshot({ type: 'png' });
  } finally { await at.close(); }
}
