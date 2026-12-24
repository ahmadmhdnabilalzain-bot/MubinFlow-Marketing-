// A free stand-in order whose one page holds a section per block, built
// through the real whole-site build (buildSite), as the design seat
// would pick the blocks. No model is called.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { buildSite } from '../lib/site-build/maker.mjs';
import { workCache } from '../lib/site-build/work-cache.mjs';
import { AR, EN, PRICES, PROOF, SECTIONS } from './site-blocks-copy.mjs';
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');

/** 5cu: the faces the creative director picked for the stand-in. */
const TYPEFACE = { kind: 'picked', latin: 'inter',
  arabic: 'ibm-plex-sans-arabic', reason: 'the stand-in keeps one pair' };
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

const frame = (ink, paper, accent, body) => '<svg xmlns="http://www.w3.org'
  + '/2000/svg" width="1600" height="1000">'
  + `<rect width="1600" height="1000" fill="${paper}"/>`
  + `<rect width="300" height="1000" fill="${ink}"/>${[0, 1, 2, 3, 4]
    .map((i) => bar(40, 160 + i * 70, 190 - (i % 3) * 30, 22, paper,
      i ? 0.45 : 1)).join('')}${bar(40, 56, 120, 36, accent)}`
  + `${bar(360, 64, 420, 40, ink)}${body}<text x="1540" y="96" `
  + `font-family="sans-serif" font-size="30" text-anchor="end" fill="${
    ink}">STAND-IN SCREEN</text></svg>`;

/** Three drawn stand-in screens: a list, a week and a figure. */
const BODIES = {
  list: (ink, accent) => [0, 1, 2].map((i) => bar(360 + i * 394, 160, 372,
    220, ink, 0.06) + bar(392 + i * 394, 196, 150, 18, ink, 0.45)
    + bar(392 + i * 394, 250, 220 - i * 40, 64, i ? ink : accent)).join('')
    + [0, 1, 2, 3].map((i) => bar(360, 420 + i * 96, 1160, 72, ink, 0.06)
      + bar(392, 446 + i * 96, 260 + (i % 2) * 140, 20, ink, 0.55)
      + bar(1340, 440 + i * 96, 140, 32, accent, i % 2 ? 0.35 : 1)).join(''),
  week: (ink, accent) => [0, 1, 2, 3, 4].map((d) => bar(360 + d * 236, 160,
    220, 780, ink, 0.05) + [0, 1, 2, 3].map((h) => ((d * 3 + h) % 4
      ? bar(376 + d * 236, 190 + h * 185 + (d % 3) * 30, 188, 120,
        (d + h) % 3 ? ink : accent, (d + h) % 3 ? 0.14 : 0.92) : ''))
    .join('')).join(''),
  trend: (ink, accent) => bar(360, 160, 1160, 560, ink, 0.05)
    + [180, 240, 210, 320, 300, 390, 430, 470].map((h, i) => bar(420
      + i * 136, 680 - h, 76, h, i > 5 ? accent : ink, i > 5 ? 1 : 0.2))
      .join('') + [0, 1, 2].map((i) => bar(360 + i * 394, 760, 372, 180,
      ink, 0.06) + bar(392 + i * 394, 800, 190, 56, i ? ink : accent))
      .join(''),
};
export const SCREEN_IDS = Object.keys(BODIES);

const screenSvg = ({ palette: [ink, paper, accent] }, id) => frame(ink,
  paper, accent, BODIES[id](ink, accent));

// each block that shows a picture has its own: one is never shown twice
const SHOWN = { bento: 'list', object: 'trend', story: 'week' };

const md = (h1, lead, parts) => [`# ${h1}`, lead, ...parts].join('\n\n');

const LEAD = { en: EN, ar: AR };

const pageOf = (heading, path, h1, sections, seo) => ({ heading, path,
  callsToAction: [], seo, english: md(h1.en, tagged(LEAD.en, heading),
    sections.en), arabic: md(h1.ar, tagged(LEAD.ar, heading), sections.ar) });

// further pages say their name, so no paragraph repeats another's
const tagged = (t, page) => (page === 'Home' ? t : `${t} (${page})`);

const seoOf = (en, ar) => ({ titleEn: en, titleAr: ar,
  descriptionEn: `${en}: a stand-in page.`,
  descriptionAr: `${ar}: صفحة تجريبية.` });

// further pages, for the footer's index
const MORE = [['Services', 'الخدمات'], ['About', 'من نحن'],
  ['Contact', 'تواصل معنا']];
const more = ([en, ar]) => pageOf(en, `/${en.toLowerCase()}`, { en, ar },
  { en: [`## ${en} in short\n\n${EN} (${en})`],
    ar: [`## ${ar} باختصار\n\n${AR} (${ar})`] },
  seoOf(`${en} stand-in`, ar));

function docs(ids, brand, extra) {
  const named = [['Home', 'الرئيسية'], ...(extra ? MORE : [])];
  const brief = { pages: named.map(([name]) => ({ name, purpose: 'show',
    action: 'read', priority: 'must' })), languages: { languages:
    ['English', 'Modern Standard Arabic'] } };
  const home = pageOf('Home', '/', { en: 'A stand-in page for the blocks',
    ar: 'صفحة تجريبية لأقسام الموقع' }, {
    en: ids.map((id) => SECTIONS[id].en), ar: ids.map((id) => SECTIONS[id].ar),
  }, seoOf(`${brand} stand-in`, 'صفحة تجريبية'));
  return { 'website-brief': brief, 'website-copy': marketingCopyByLanguage({
    languageSwitch: { ar: 'العربية', en: 'English' },
    pages: [home, ...(extra ? MORE.map(more) : [])] }) };
}

/** The filed proof and price list a stand-in order holds. */
function filedIn(dir) {
  const write = (name, v) => {
    const file = path.join(dir, name);
    fs.writeFileSync(file, JSON.stringify(v));
    return { file };
  };
  return { siteProof: write('proof.json', PROOF),
    priceList: write('prices.json', PRICES) };
}

async function assetsOf(out, look) {
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  return Promise.all(SCREEN_IDS.map(async (id) => {
    const to = `assets/${id}.png`;
    await sharp(Buffer.from(screenSvg(look, id))).png()
      .toFile(path.join(out, to));
    return { file: path.join(out, to), to };
  }));
}

/** Pictures filed for tiles, by the file's stem: { stem: source file }. */
const picturesIn = (out, tiles) => Promise.all(Object.entries(tiles)
  .map(async ([stem, from]) => {
    const to = `assets/${stem}.jpg`;
    await sharp(from).resize({ width: 1200, withoutEnlargement: true })
      .jpeg({ quality: 80 }).toFile(path.join(out, to));
    return { file: path.join(out, to), to };
  }));

function modelIn(out, from) {
  const to = 'assets/product.glb';
  fs.copyFileSync(from, path.join(out, to));
  return { file: path.join(out, to), to };
}

/** Builds into `dir`/site. `p`: { ids, look, plan, system, unfiled,
 * pages, harden, direction, model,
 * tiles }: `plan` is what the stand-in seat answers for the home
 * page. */
export async function buildBlocks(dir, p) {
  const look = LOOKS[p.look ?? 'sand'];
  const out = path.join(dir, 'site');
  fs.mkdirSync(dir, { recursive: true });
  const order = { legalName: look.brand, records: [],
    brand: { kind: 'none', typeface: p.typeface ?? TYPEFACE },
    ...(p.unfiled ? {} : filedIn(dir)) };
  for (const [artifact, body] of Object.entries(docs(p.ids, look.brand,
    p.pages))) {
    const file = path.join(dir, `${artifact}.json`);
    fs.writeFileSync(file, JSON.stringify({ body }));
    order.records.push({ artifact, files: [file] });
  }
  const asked = [];
  const plan = p.plan ?? { hero: 'type', heroScreen: null, css: '',
    sections: p.ids.map((id) => ({ layout: id,
      screen: SHOWN[id] ?? null })) };
  const ask = async ({ unit, task }) => {
    asked.push({ unit, task });
    const other = { hero: 'type', css: '', sections: [{ layout: 'prose' }] };
    const json = unit === 'system' ? { ground: look.ground, scene: 'none',
      accent: look.palette[2], css: '', ...(p.direction
      ? { direction: p.direction } : {}), ...p.system }
      : unit === 'page-home' ? plan : other;
    return { content: JSON.stringify(json), costUsd: 0 };
  };
  const result = await buildSite({ order, concept: { palette: look.palette,
    screenIds: SCREEN_IDS }, files: [...await assetsOf(out, look),
    ...await picturesIn(out, p.tiles ?? {}),
    ...(p.model ? [modelIn(out, p.model)] : [])], out, ask,
  cache: workCache(path.join(dir, 'work')), board: [],
  harden: p.harden ? undefined : false,
  brand: look.brand, check: () => [], textCheck: () => [], qa: async () => [],
  layout: async () => ({ faults: new Map(), lab: new Map() }) });
  return { ...result, out, asked };
}
