// The one page the owner reads before a film is made, as PNG and PDF:
// who it is for and what it should make them feel, then two columns of
// shots, each with its filed frame, how the camera moves, what happens,
// what is heard, what is on the phone, and its seconds.
import fs from 'node:fs';
import path from 'node:path';
import { FRAME, laid, printed, sharp, svg, words, wrap } from
  './film-board-frame.mjs';
import { filed } from './picture-file.mjs';

const PAGE = { w: 1120, gap: 40, head: 330, text: 540 };
const INK = 'fill="#111827"';
const KEY = 'fill="#047857" font-weight="700"';

function told(shot, n, narrow) {
  let y = 46;
  const block = (text, size, more = INK, most = 33) => {
    const lines = wrap(text, narrow ? Math.round(most * 0.66) : most);
    const out = words(0, y, lines, size, more);
    y += lines.length * size * 1.22 + 12;
    return out;
  };
  const phone = shot.phone && shot.phone.split('\n')
    .map((l) => l.replace(/^- (.*)/, '$1 (deleted)')).join(' · ');
  return svg(FRAME.w, PAGE.text, block(`${n}  ·  ${shot.seconds} s`, 36,
    `${INK} font-weight="800"`) + block(shot.happens, 29)
    + block('Camera', 21, KEY) + block(shot.camera, 25, INK, 38)
    + block('Heard', 21, KEY) + block(shot.heard, 25, INK, 38)
    + (phone ? block('On her phone', 21, KEY) + block(phone, 23,
      'fill="#4b5563"', 42) : ''));
}

function heading(script) {
  const total = script.shots.reduce((n, x) => n + x.seconds, 0);
  let y = 76;
  const block = (text, size, more, most) => {
    const lines = wrap(text, most);
    const out = words(0, y, lines, size, more);
    y += lines.length * size * 1.22 + 14;
    return out;
  };
  return svg(FRAME.w * 2, PAGE.head, block(script.title, 52,
    `${INK} font-weight="800"`, 36) + block(`For: ${script.audience}`, 29,
    INK, 68) + block(`It should leave them: ${script.feeling}`, 29, INK, 68)
    + block(`${script.shots.length} shots · ${total} seconds · script to `
      + 'approve; no film made yet', 25, 'fill="#6b7280"', 70));
}

// a push in shows, beside its words, the wide shot it starts from
async function wide(frame, shot, pin, root) {
  if (!pin?.focus) return [];
  const small = await sharp(await laid(frame, shot,
    { corners: pin.corners }, root)).resize(160).png().toBuffer();
  return [{ input: small, dx: FRAME.w - 160, dy: 60 }, { input: svg(160, 34,
    words(0, 24, ['starts wide'], 20, 'fill="#6b7280"')),
  dx: FRAME.w - 160, dy: 350 }];
}

async function cell(i, { script, piece, kept, root, marks, brand }) {
  const shot = script.shots[i];
  const pin = marks[i + 1];
  const frame = await filed({ ...kept, name: `${piece}/shot-${i + 1}.png` });
  const picture = await printed(await laid(frame, shot, pin, root), shot,
    { type: pin?.type, end: i === script.shots.length - 1, brand });
  const left = PAGE.gap / 2 + (i % 2) * (FRAME.w + PAGE.gap / 2);
  const top = PAGE.head + Math.floor(i / 2) * (FRAME.h + PAGE.text);
  const extra = await wide(frame, shot, pin, root);
  return [{ input: picture, left, top },
    { input: told(shot, i + 1, extra.length > 0), left, top: top + FRAME.h },
    ...extra.map((x) => ({ input: x.input, left: left + x.dx,
      top: top + FRAME.h + x.dy }))];
}

/** A one-page PDF holding the picture. */
export function pdfOf(jpeg, w, h) {
  const art = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`;
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources `
      + '<< /XObject << /P 4 0 R >> >> /Contents 5 0 R >>',
    [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} `
      + '/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode '
      + `/Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream'],
    `<< /Length ${art.length} >>\nstream\n${art}\nendstream`];
  const parts = [Buffer.from('%PDF-1.4\n')];
  const at = [];
  const size = () => parts.reduce((n, p) => n + p.length, 0);
  objects.forEach((o, i) => {
    at.push(size());
    for (const p of [`${i + 1} 0 obj\n`, ...[o].flat(), '\nendobj\n']) {
      parts.push(Buffer.from(p));
    }
  });
  const table = size();
  parts.push(Buffer.from(`xref\n0 ${objects.length + 1}\n`
    + `0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')
    } 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root `
    + `1 0 R >>\nstartxref\n${table}\n%%EOF\n`));
  return Buffer.concat(parts);
}

/** Writes `out` (PNG) and the same page as PDF beside it. */
export async function filmPage(o) {
  const marks = fs.existsSync(o.pins)
    ? JSON.parse(fs.readFileSync(o.pins)) : {};
  const parts = [{ input: heading(o.script), left: PAGE.gap / 2, top: 0 }];
  for (const i of o.script.shots.keys()) {
    parts.push(...await cell(i, { ...o, marks }));
  }
  const height = PAGE.head + Math.ceil(o.script.shots.length / 2)
    * (FRAME.h + PAGE.text);
  const page = await sharp({ create: { width: PAGE.w, height, channels: 3,
    background: '#ffffff' } }).composite(parts).png().toBuffer();
  fs.mkdirSync(path.dirname(o.out), { recursive: true });
  await sharp(page).png({ palette: true, quality: 92, effort: 8 })
    .toFile(o.out);
  fs.writeFileSync(o.out.replace(/\.png$/, '.pdf'), pdfOf(
    await sharp(page).jpeg({ quality: 90 }).toBuffer(), PAGE.w, height));
}
