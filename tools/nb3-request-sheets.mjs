#!/usr/bin/env node
// Free proof for the Nano Banana 3 guide (W-NB3-GUIDE): three briefs go
// through the real prompt builder and come out as request sheets. No
// call is made and nothing is paid for. Usage:
//   node --import tsx tools/nb3-request-sheets.mjs [--out file]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// the prompt builder's picture kind for a person in the frame
const PHOTO_OF_PERSON = 'person';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'docs', 'proof',
  'nb3-request-sheets.md');
const { buildPrompt } = await import(
  '../packages/media-gen/src/prompt-build.ts');

const TIN = { tag: 'image 1', kind: 'image', role: 'appearance',
  use: "the tin's shape, lid, finish and printed label" };
const base = { family: 'nano-banana', kind: 'product', aspect: '4:5',
  use: 'a product photograph for a vertical advertisement',
  scene: 'a pale limestone counter, morning window light from the left',
  subject: 'the tin in image 1, centred in the lower half',
  light: 'a large soft window from the left, shadow falling right',
  framing: 'a three-quarter view at counter height, 85 mm lens',
  refs: [TIN], keep: ["the tin's shape, lid, finish and label"],
  clean: { where: 'The top third', colour: 'warm cream' } };

export const BRIEFS = [
  { id: 'B1', title: 'Product still with an Arabic and an English line',
    asked: { ...base, words: 'one Arabic line and one English line' },
    route: { ...base, details: 'matte ceramic glaze, soft contact '
      + 'shadow' }, why: 'words are laid by the renderer in the clean '
      + 'zone (4qg); the tin keeps its real print from the reference' },
  { id: 'B2', title: 'Lifestyle photo with a person',
    asked: null, route: { ...base, kind: PHOTO_OF_PERSON, aspect: '4:5',
      use: 'a lifestyle photograph for a vertical post', refs: [],
      keep: [], clean: { where: 'The right third', colour: 'soft sand' },
      subject: 'a woman in a plain long linen shirt and trousers '
        + 'seated at a cafe table, one hand around a cup, in profile',
      scene: 'a bright cafe corner with a plain wall behind',
      light: 'the window on the left alone, with no overhead lights',
      framing: 'a 50 mm eye-level view with shallow depth of field',
      details: 'visible skin pores, fine lines, natural fabric weave, '
        + 'light falling softly on skin, hair and eyes' },
    why: 'texture words and one named light source; no likeness; hands '
      + 'held small and still' },
  { id: 'B3', title: "Edit of a client's photo", asked: null,
    route: { ...base, kind: 'edit', aspect: '1:1',
      use: "an edit of the client's photograph", clean: undefined,
      subject: 'the tin in image 1 on the same counter',
      change: 'the wall behind the tin becomes warm cream (#F4EBD9)',
      keep: ["the tin's shape, lid, finish and label", 'the counter',
        'the light and the shadow', 'the camera angle'] },
    why: 'one change, then what stays; one hop from the master; a mask '
      + 'when the pixels around must stay (still-requests.md)' },
];

const PERSON = { tag: 'image 2', kind: 'image', role: 'appearance',
  use: "the woman's face, hair and build" };
const SCENES = ['at a cafe table, the tin beside her cup',
  'holding the tin in both hands, looking at it',
  'at a market stall, the tin on the counter in front of her',
  'by a sunlit window, the tin on the sill',
  'walking out of the shop, the tin in her bag'];
const frame = (n) => ({ ...base, kind: PHOTO_OF_PERSON, aspect: '4:5',
  use: `frame ${n} of 5 of a carousel post`,
  refs: [TIN, PERSON], clean: { where: 'The top fifth',
    colour: 'soft sand' },
  keep: ["the tin's shape, lid, finish and label",
    "the woman's face, hair, plain linen clothing and build"],
  subject: `the woman in image 2, ${SCENES[n - 1]}`,
  scene: 'a bright street in the old quarter, plain walls',
  light: 'warm morning sun from the left, shadow falling right',
  framing: 'a 50 mm eye-level view, shallow depth of field' });

const wrap = (t, ind = '  ', w = 78) => {
  const out = []; let l = ind;
  for (const x of String(t).split(' ')) {
    if ((l + x).length > w) { out.push(l.trimEnd()); l = ind; }
    l += `${x} `;
  }
  out.push(l.trimEnd()); return out.join('\n');
};
const fenced = (t) => `\`\`\`text\n${t}\n\`\`\``;

function show(spec) {
  const r = buildPrompt(spec);
  if (!r.ok) return `refused: ${r.refusals.map((x) => x.code).join(', ')}\n`
    + r.refusals.map((x) => wrap(`- ${x.code}: ${x.message}`)).join('\n');
  const f = Object.entries(r.fields).map(([k, v]) => `${k}=${v}`);
  return [`request_text:`, wrap(r.prompt), `fields: ${f.join(', ')}`,
    `model: Nano Banana 3 through fal; resolution 2K; thinking medium`,
    `warnings: ${r.warnings.map((x) => x.code).join(', ') || 'none'}`]
    .join('\n');
}

export function sheets() {
  const o = ['# Nano Banana 3: request sheets from the real builder', '',
    'Run: 2026-12-21. Built by `packages/media-gen` `buildPrompt`. No',
    'generation was made; no call was paid for. Stand-in client.', ''];
  for (const b of BRIEFS) {
    o.push(`## ${b.id}: ${b.title}`, '');
    if (b.asked) o.push('As the client asked (words in the picture):',
      fenced(show(b.asked)), '');
    o.push('Route taken:', fenced(show(b.route)), '',
      wrap(`Why: ${b.why}.`, ''), '');
  }
  o.push('## B4: Carousel of 5 frames, one product and one person', '',
    'Each frame is made from the two masters (image 1 the tin, image 2',
    'the woman), never from the previous frame. Same keep clause, same',
    'lens and light words; one change a frame.', '');
  for (let n = 1; n <= 5; n += 1) {
    o.push(`Frame ${n}:`, fenced(show(frame(n))), '');
  }
  o.push('## Required elements: a request missing one is flagged', '');
  const miss = [['aspect', { aspect: '' }], ['light', { light: '' }],
    ['reference role', { refs: [{ ...TIN, role: undefined }] }]];
  for (const [n, p] of miss) {
    o.push(`Missing ${n}:`, fenced(show({ ...BRIEFS[0].route, ...p })), '');
  }
  return o.join('\n');
}

const i = process.argv.indexOf('--out');
const dest = i > 0 ? process.argv[i + 1] : OUT;
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, `${sheets()}\n`);
console.log(`wrote ${path.relative(process.cwd(), dest)}`);
