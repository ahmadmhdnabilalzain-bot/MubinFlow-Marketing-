// Files the product-UI evidence of the app references (round 4): the
// pictures chosen by eye from ui/ (untracked, 4mg) are copied to
// ui-pick/<id>/N.png, hashed in ui-pick.sha256, and filed as entries
// `appui-<id>` in org/visual-evidence.json. These, not the marketing
// pages of register-refs.mjs (superseded, kept: 4nz), judge an app-screen.
//   node lab/w-app-design/register-ui.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const U = 'lab/w-app-design/ui';
const P = 'lab/w-app-design/ui-pick';
// id: [url, [[file, crop?]...]]  (crop = x,y,w,h for ImageMagick-free
// python crop below)
const PICKS = {
  linear: ['https://linear.app', ['linear/04.png', 'linear/08.png',
    'linear/01.png']],
  stripe: ['https://stripe.com/billing', ['stripe/06.png',
    'stripe/08.png', 'stripe/04.png']],
  notion: ['https://www.notion.com/product', ['notion/03.png',
    'notion/04.png', 'notion/05.png']],
  vercel: ['https://vercel.com/templates', ['vercel/02.png',
    'vercel/03.png', 'vercel/04.png']],
  mercury: ['https://mercury.com', ['mercury/05.png', 'mercury/06.png']],
  feedbird: ['https://feedbird.com/pricing',
    ['feedbird/01.png']],
};
const NOT_SEEN = {
  arc: 'no product screen on its public page (black video frames)',
  framer: 'one video still under a consent banner; no clean crop',
  '99dollarsocial': 'its pages show the posts it makes, not a UI',
};
const ASPECTS = ['copy', 'imagery', 'type', 'colour', 'layout', 'icons',
  'texture', 'templates', 'menus', 'phone', 'forms', 'arabic', 'motion',
  'interaction', 'speed'];
const WHAT = { copy: 'labels and microcopy in the interface',
  imagery: 'pictures and renders inside the product',
  type: 'type scale and weights in the UI',
  colour: 'palette and surface colours of the UI',
  layout: 'hierarchy, density and spacing of the screen',
  icons: 'icon set and its use in the UI',
  texture: 'surface, depth and borders of the UI',
  templates: 'repeated rows, cards and panels' };
const ABSENT = { menus: 'the crops show the content area, not the menus',
  phone: 'the crops are desktop UI; no phone view is published',
  forms: 'no form is shown in these crops',
  arabic: 'English-only product pages; no right-to-left UI shown',
  motion: 'stills of the UI; no recording was made',
  interaction: 'stills of the UI; no recording was made',
  speed: 'a published still has no load figure' };
fs.mkdirSync(P, { recursive: true });
const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json', 'utf8'));
const lines = [];
for (const [id, [url, files]] of Object.entries(PICKS)) {
  const dir = path.join(P, id);
  fs.mkdirSync(dir, { recursive: true });
  const pics = files.map((f, i) => {
    const to = path.join(dir, `${i + 1}.png`);
    if (f.startsWith('@')) fs.copyFileSync(f.slice(1), to);
    else fs.copyFileSync(path.join(U, f), to);
    lines.push(`${crypto.createHash('sha256').update(fs.readFileSync(to))
      .digest('hex')}  ${to}`);
    return to;
  });
  const aspects = {};
  for (const a of ASPECTS) {
    aspects[a] = WHAT[a] ? { pictures: pics, notes: [WHAT[a],
      `${pics.length} product UI crops from ${url}`] }
      : { absent: ABSENT[a] };
  }
  const entry = { id: `appui-${id}`, source: 'app', productUi: true,
    pictureSource: 'capture', category: 'app', date: '2026-12-17', url,
    pictures: pics, mapKinds: {}, pages: [{ label: 'product UI',
      kind: 'home', url, pictures: pics }], aspects };
  const at = ev.entries.findIndex((e) => e.id === entry.id);
  if (at >= 0) ev.entries[at] = entry; else ev.entries.push(entry);
}
for (const e of ev.entries) {
  if (e.id.startsWith('app-') && e.category === 'app') {
    e.superseded = 'marketing pages; see appui-*';
  }
}
ev.notSeenUi = NOT_SEEN;
fs.writeFileSync('org/visual-evidence.json',
  JSON.stringify(ev, null, 1) + '\n');
fs.writeFileSync('lab/w-app-design/ui-pick.sha256', lines.join('\n') + '\n');
console.log(`filed ${Object.keys(PICKS).length} product-UI references`);
