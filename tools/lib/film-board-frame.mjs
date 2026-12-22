// One frame of the script page as the film will show it: our screens
// laid on the phone and the monitor, and the printed words in the brand's
// type over a soft shade.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pinScreens } from './social-pin-screen.mjs';

export const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');
export const xml = (t) => String(t).replace(/&/g, '&amp;')
  .replace(/</g, '&lt;');
export const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/`
  + `2000/svg" width="${w}" height="${h}" font-family="Inter Display, Inter">`
  + `${body}</svg>`);
export const FRAME = { w: 540, h: 960 };

export function wrap(text, most) {
  return String(text).split('\n').flatMap((line) => {
    const out = [''];
    for (const word of line.split(' ')) {
      const next = `${out.at(-1)} ${word}`.trim();
      if (next.length > most && out.at(-1)) out.push(word);
      else out[out.length - 1] = next;
    }
    return out;
  });
}

export const words = (x, y, lines, size, more = '') => lines.map((l, i) =>
  `<text x="${x}" y="${y + i * size * 1.22}" font-size="${size}" ${more}>${
    xml(l)}</text>`).join('');

/** A phone screen as we lay it: the clock and one card a line; a line
 * starting "- " is being swiped away. */
export function phoneScreen(text, clock) {
  let y = 330;
  const cards = String(text).split('\n').filter(Boolean).map((line) => {
    const gone = line.startsWith('- ');
    const lines = wrap(line.replace(/^- /, ''), 17);
    const h = 70 + lines.length * 62;
    const card = `<rect x="${gone ? 14 : 36}" y="${y}" width="628"
      height="${h}" rx="30" fill="#e9edf2"/>${words(gone ? 50 : 72, y + 84,
      lines, 48, 'fill="#0f172a" font-weight="bold"')}${gone ? `<rect x="534"
      y="${y}" width="166" height="${h}" fill="#dc2626"/>${words(548,
      y + h / 2 + 12, ['Delete'], 36, 'fill="#fff"')}` : ''}`;
    y += h + 26;
    return card;
  }).join('');
  return sharp(svg(700, 1500, `<rect width="700" height="1500"
    fill="#fbfcfd"/>${words(350, 230, [clock], 130,
    'fill="#0f172a" text-anchor="middle"')}${cards}`)).png().toBuffer();
}

const at = (q, u, v) => [0, 1].map((k) => (q[0][k] * (1 - u) + q[1][k] * u)
  * (1 - v) + (q[3][k] * (1 - u) + q[2][k] * u) * v);

// the camera's end of a push in: a 9:16 cut round the part that matters
async function pushIn(picture, corners, [u0, v0, u1, v1]) {
  const { width, height } = await sharp(picture).metadata();
  const [cx, cy] = at(corners, (u0 + u1) / 2, (v0 + v1) / 2);
  const part = at(corners, u1, v0)[0] - at(corners, u0, v0)[0];
  const w = Math.round(Math.min(width, part * 1.08));
  const h = Math.round(Math.min(height, w * 16 / 9));
  const clamp = (v, most) => Math.round(Math.max(0, Math.min(most, v)));
  return sharp(picture).extract({ width: w, height: h,
    left: clamp(cx - w / 2, width - w),
    top: clamp(cy - h / 2, height - h) }).toBuffer();
}

const clockOf = (hour) => /\d\d?:\d\d/.exec(hour)?.[0] ?? '';

// the monitor shows the desktop view of a filed phone-shaped screen
function desktopOf(file) {
  const wide = file.replace('/social/', '/').replace(/\.png$/, '.webp');
  return fs.existsSync(wide) ? wide : file;
}

/** The frame with its screens laid on. `pin`: { corners, focus? }. */
export async function laid(frame, shot, pin, root) {
  if (!pin?.corners) return frame;
  const { width } = await sharp(frame).metadata();
  const up = pin.focus ? 2 : 1;
  const photo = await sharp(frame).resize(width * up).png().toBuffer();
  const corners = pin.corners.map((p) => p.map((v) => v * up));
  const screen = shot.screen ? desktopOf(path.join(root, shot.screen))
    : await phoneScreen(shot.phone, clockOf(shot.hour));
  const got = await pinScreens(photo, [{ corners, screen }]);
  return pin.focus ? pushIn(got, corners, pin.focus) : got;
}

// a shade with no edge, under the words only
const shade = (x, y, w, h) => `<filter id="s" x="-60%" y="-60%"
  width="220%" height="220%"><feGaussianBlur stdDeviation="34"/></filter>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="60" fill="#0b1220"
  opacity="0.62" filter="url(#s)"/>`;

/** Where the words go: { x, y (first baseline), size, chars }; bottom
 * left of the frame unless the shot's pin says otherwise. */
export const placeOf = (text, type = {}) => {
  const { size = 42, chars = 21, x = 32 } = type;
  const lines = wrap(text, chars);
  const y = type.y ?? FRAME.h - 56 - (lines.length - 1) * size * 1.22;
  return { x, y, size, lines };
};

function headline(shot, type) {
  const { x, y, size, lines } = placeOf(shot.text, type);
  const wide = Math.max(...lines.map((l) => l.length)) * size * 0.56;
  return shade(x - 24, y - size - 12, wide + 48,
    lines.length * size * 1.22 + 30) + words(x, y, lines, size,
    'fill="#ffffff" font-weight="800" letter-spacing="-0.5"');
}

// the sky darkened from the top edge, as on the brand's carousel
const fall = (h) => `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0b1220" stop-opacity="0.62"/>
  <stop offset="0.7" stop-color="#0b1220" stop-opacity="0.45"/>
  <stop offset="1" stop-color="#0b1220" stop-opacity="0"/></linearGradient>
  <rect width="${FRAME.w}" height="${h}" fill="url(#f)"/>`;

// the end card: the line, the wordmark with the product, the action
async function endCard(shot, brand) {
  const [line, name, action] = shot.text.split('\n').slice(-3);
  const head = wrap(line, 18);
  const mark = await sharp(Buffer.from(brand.wordmark.onDark), {
    density: 300 }).resize({ width: 190 }).png().toBuffer();
  const tall = (await sharp(mark).metadata()).height;
  const under = 74 + head.length * 56;
  const product = name.replace(/^.*? - /, '- ');
  return { base: svg(FRAME.w, FRAME.h, `${fall(under
    + 170)}${words(32, 80, head, 46,
    'fill="#fff" font-weight="800" letter-spacing="-0.5"')}${words(232,
    under + tall - 6, [product], 24, 'fill="#e5e7eb"')}<rect x="32"
    y="${under + tall + 24}" width="196" height="54" rx="27"
    fill="#f5c542"/>${words(130, under + tall + 59, [action], 25,
    'fill="#10151f" font-weight="700" text-anchor="middle"')}`),
  mark: { input: mark, left: 32, top: under } };
}

/** The frame as the viewer sees it. `end` marks the closing card. */
export async function printed(frame, shot, { type, end, brand }) {
  const layers = [];
  if (end && shot.text) {
    const card = await endCard(shot, brand);
    layers.push({ input: card.base }, card.mark);
  } else if (shot.text || shot.label) {
    const label = shot.label ? `<rect x="24" y="24" width="170" height="36"
      rx="18" fill="#0b1220" opacity="0.6"/>${words(44, 49, [shot.label], 19,
      'fill="#fff"')}` : '';
    layers.push({ input: svg(FRAME.w, FRAME.h,
      `${shot.text ? headline(shot, type) : ''}${label}`) });
  }
  return sharp(frame).resize(FRAME.w, FRAME.h, { fit: 'cover' })
    .composite(layers).png().toBuffer();
}
