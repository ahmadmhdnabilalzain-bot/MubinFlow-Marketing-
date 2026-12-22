// The one page the owner reads before a film is made: each shot's filed
// frame with the words we lay on it (phone screens, the real screen on
// the monitor, the printed line), what happens, what is heard, seconds.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { filed } from './picture-file.mjs';
import { pinScreens } from './social-pin-screen.mjs';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');
const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/`
  + `2000/svg" width="${w}" height="${h}" font-family="DejaVu Sans">${body
  }</svg>`);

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

const words = (x, y, lines, size, more = '') => lines.map((l, i) =>
  `<text x="${x}" y="${y + i * size * 1.3}" font-size="${size}" ${more}>${
    xml(l)}</text>`).join('');

/** A phone screen as we lay it: the clock and one card a line; a line
 * starting "- " is being swiped away. */
export function phoneScreen(text, clock) {
  let y = 330;
  const cards = String(text).split('\n').filter(Boolean).map((line) => {
    const gone = line.startsWith('- ');
    const lines = wrap(line.replace(/^- /, ''), 17);
    const h = 70 + lines.length * 62;
    const x = gone ? 14 : 36;
    const card = `<rect x="${x}" y="${y}" width="628" height="${h}" rx="30"
      fill="#e9edf2"/>${words(x + 36, y + 84, lines, 48,
      'fill="#0f172a" font-weight="bold"')}${gone ? `<rect x="534" y="${y}"
      width="166" height="${h}" fill="#dc2626"/>${words(552,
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

const screenOf = (shot, root) => (shot.screen
  ? desktopOf(path.join(root, shot.screen))
  : phoneScreen(shot.phone, clockOf(shot.hour)));

// a push in also shows, beside its words, the wide shot it starts from
async function wide(frame, shot, pin, root) {
  if (!pin?.focus) return null;
  const small = await sharp(await laid(frame, shot,
    { corners: pin.corners }, root)).resize(190).png().toBuffer();
  return [{ input: small, dx: 10, dy: PAGE.fh - 370 }, { input: svg(220, 40,
    words(0, 28, ['starts wide'], 24, 'fill="#6b7280"')), dx: 215,
  dy: PAGE.fh - 68 }];
}

/** The frame with its screens laid on. `pin`: { corners, focus? }. */
export async function laid(frame, shot, pin, root) {
  if (!pin?.corners) return frame;
  const { width } = await sharp(frame).metadata();
  const up = pin.focus ? 2 : 1;
  const photo = await sharp(frame).resize(width * up).png().toBuffer();
  const corners = pin.corners.map((p) => p.map((v) => v * up));
  const screen = await screenOf(shot, root);
  const got = await pinScreens(photo, [{ corners, screen }]);
  return pin.focus ? pushIn(got, corners, pin.focus) : got;
}

const clockOf = (hour) => /\d\d?:\d\d/.exec(hour)?.[0] ?? '';

// the monitor shows the desktop view of a filed phone-shaped screen
function desktopOf(file) {
  const wide = file.replace('/social/', '/').replace(/\.png$/, '.webp');
  return fs.existsSync(wide) ? wide : file;
}

// the printed line, in the lower third, readable on any light
async function printed(frame, shot, w, h, textAt) {
  const lines = shot.text ? wrap(shot.text, 22) : [];
  // the line sits where it hides neither the face nor the screen
  const top = textAt ? Math.round(textAt * h) - (lines.length - 1) * 48
    : h - 70 - lines.length * 48;
  const shade = lines.length ? `<rect y="${top - 46}" width="${w}"
    height="${lines.length * 48 + 24}" fill="#000" opacity="0.45"/>` : '';
  const label = shot.label ? `<rect x="12" y="12" width="200" height="34"
    rx="8" fill="#000" opacity="0.55"/>${words(22, 35, [shot.label], 20,
    'fill="#fff"')}` : '';
  return sharp(frame).resize(w, h, { fit: 'cover' }).composite([{ input:
    svg(w, h, `${shade}${words(w / 2, top, lines, 36,
      'fill="#fff" font-weight="bold" text-anchor="middle"')}${label}`) }])
    .png().toBuffer();
}

function told(shot, n, w, h) {
  let y = 60;
  const block = (text, size, more = 'fill="#111827"') => {
    const lines = wrap(text, Math.floor(w / (size * 0.6)));
    const out = words(10, y, lines, size, more);
    y += lines.length * size * 1.3 + 22;
    return out;
  };
  return svg(w, h, block(`Shot ${n} · ${shot.seconds} s`, 44,
    'fill="#111827" font-weight="bold"')
    + block(shot.hour, 28, 'fill="#6b7280"')
    + block('Happens', 24, 'fill="#047857" font-weight="bold"')
    + block(shot.happens, 34)
    + block('Heard', 24, 'fill="#047857" font-weight="bold"')
    + block(shot.heard, 34)
    + (shot.phone ? block('On her phone', 24, 'fill="#047857" '
      + 'font-weight="bold"') + block(shot.phone.split('\n').map((l) =>
      l.replace(/^- (.*)/, '$1 (deleting)')).join('\n'), 30) : ''));
}

const PAGE = { w: 1080, fw: 540, fh: 960, gap: 24, head: 230 };

/** Writes the page to `out` from the frames filed in the order's store. */
export async function filmPage({ script, piece, kept, pins, root, out }) {
  const marks = fs.existsSync(pins) ? JSON.parse(fs.readFileSync(pins)) : {};
  const { w, fw, fh, gap, head } = PAGE;
  const total = script.shots.reduce((n, x) => n + x.seconds, 0);
  const parts = [{ left: 0, top: 0, input: svg(w, head, `${words(30, 90,
    wrap(script.title, 32), 48, 'fill="#111827" font-weight="bold"')}${words(
    30, 160, [`${script.shots.length} shots · ${total} seconds · script to `
      + 'approve; no film made yet'], 28, 'fill="#4b5563"')}`) }];
  for (const [i, shot] of script.shots.entries()) {
    const top = head + i * (fh + gap);
    const frame = await filed({ ...kept, name: `${piece}/shot-${i + 1}.png` });
    const full = await laid(frame, shot, marks[i + 1], root);
    parts.push({ left: 0, top,
      input: await printed(full, shot, fw, fh, marks[i + 1]?.textAt) },
    { left: fw + 20, top, input: told(shot, i + 1, w - fw - 40, fh) });
    for (const x of await wide(frame, shot, marks[i + 1], root) ?? []) {
      parts.push({ input: x.input, left: fw + 20 + x.dx, top: top + x.dy });
    }
  }
  const height = head + script.shots.length * (fh + gap);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp({ create: { width: w, height, channels: 3,
    background: '#ffffff' } }).composite(parts)
    .png({ palette: true, quality: 92, effort: 8 }).toFile(out);
}
