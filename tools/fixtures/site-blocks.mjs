// A free stand-in order whose one page holds a section per block, built
// through the real whole-site build (buildSite), as the design seat
// would pick the blocks. No model is called.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { buildSite } from '../lib/site-build/maker.mjs';
import { workCache } from '../lib/site-build/work-cache.mjs';
import { AR, EN, SECTIONS } from './site-blocks-copy.mjs';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');

/** Two invented businesses, so two clients can be seen not to look
 * alike. */
export const LOOKS = {
  sand: { brand: 'Stand-in Clinic', palette: ['#14332e', '#f4f1ea',
    '#b4532a'], ground: 'light' },
  night: { brand: 'Stand-in Freight', palette: ['#0c1220', '#eef2f8',
    '#c9f25d'], ground: 'dark' },
};

const bar = (x, y, w, h, c, o = 1) => `<rect x="${x}" y="${y}" width="${w}" `
  + `height="${h}" rx="10" fill="${c}" opacity="${o}"/>`;

/** A drawn stand-in product screen, labelled as one. */
function screenSvg({ palette: [ink, paper, accent] }) {
  const rows = [0, 1, 2, 3].map((i) => bar(360, 420 + i * 96, 1160, 72, ink,
    0.06) + bar(392, 446 + i * 96, 260 + (i % 2) * 140, 20, ink, 0.55)
    + bar(1340, 440 + i * 96, 140, 32, accent, i % 2 ? 0.35 : 1)).join('');
  const tiles = [0, 1, 2].map((i) => bar(360 + i * 394, 160, 372, 220, ink,
    0.06) + bar(392 + i * 394, 196, 150, 18, ink, 0.45)
    + bar(392 + i * 394, 250, 220 - i * 40, 64, i ? ink : accent)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">`
    + `<rect width="1600" height="1000" fill="${paper}"/>`
    + `<rect width="300" height="1000" fill="${ink}"/>${[0, 1, 2, 3, 4]
      .map((i) => bar(40, 160 + i * 70, 190 - (i % 3) * 30, 22, paper,
        i ? 0.45 : 1)).join('')}${bar(40, 56, 120, 36, accent)}`
    + `${bar(360, 64, 420, 40, ink)}${tiles}${rows}<text x="1540" y="96" `
    + `font-family="sans-serif" font-size="30" text-anchor="end" fill="${
      ink}">STAND-IN SCREEN</text></svg>`;
}

const md = (h1, lead, parts) => [`# ${h1}`, lead, ...parts].join('\n\n');

function docs(ids, brand) {
  const sections = (lang) => ids.map((id) => SECTIONS[id][lang]);
  const lead = { en: EN, ar: AR };
  const brief = { pages: [{ name: 'Home', purpose: 'show the blocks',
    action: 'read', priority: 'must' }], languages: { languages:
    ['English', 'Modern Standard Arabic'] } };
  const copy = { languageSwitch: { ar: 'العربية', en: 'English' }, pages: [{
    heading: 'Home', path: '/', callsToAction: [], seo: {
      titleEn: `${brand} stand-in page`, titleAr: 'صفحة تجريبية',
      descriptionEn: 'A stand-in page.', descriptionAr: 'صفحة تجريبية.' },
    english: md('A stand-in page for the section blocks', lead.en, sections('en')),
    arabic: md('صفحة تجريبية لأقسام الموقع', lead.ar, sections('ar')) }] };
  return { 'website-brief': brief, 'website-copy': copy };
}

async function assetsOf(out, look) {
  const to = 'assets/dashboard.png';
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  await sharp(Buffer.from(screenSvg(look))).png().toFile(path.join(out, to));
  return [{ file: path.join(out, to), to }];
}

/** Builds into `dir`/site. `p`: { ids, look, filed, plan }: `plan` is
 * what the stand-in seat answers for the home page. */
export async function buildBlocks(dir, p) {
  const look = LOOKS[p.look ?? 'sand'];
  const out = path.join(dir, 'site');
  const order = { legalName: look.brand, records: [], ...p.order };
  for (const [artifact, body] of Object.entries(docs(p.ids, look.brand))) {
    const file = path.join(dir, `${artifact}.json`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ body }));
    order.records.push({ artifact, files: [file] });
  }
  const asked = [];
  const plan = p.plan ?? { hero: 'type', heroScreen: null, css: '',
    sections: p.ids.map((id) => ({ layout: id, screen: 'dashboard' })) };
  const ask = async ({ unit, task }) => {
    asked.push({ unit, task });
    const json = unit === 'system' ? { ground: look.ground, scene: 'none',
      accent: look.palette[2], css: '', ...p.system } : plan;
    return { content: JSON.stringify(json), costUsd: 0 };
  };
  const result = await buildSite({ order, concept: { palette: look.palette,
    screenIds: ['dashboard'] }, files: await assetsOf(out, look), out, ask,
  cache: workCache(path.join(dir, 'work')), board: [], harden: false,
  brand: look.brand, check: () => [], textCheck: () => [], qa: async () => [],
  layout: async () => ({ faults: new Map(), lab: new Map() }) });
  return { ...result, out, asked };
}
