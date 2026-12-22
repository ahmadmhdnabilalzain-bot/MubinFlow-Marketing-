// A look at the first screen and its turns through the real renderer and
// assembler, before website-copy exists: the words are the signed
// concept's (v33) and, in Arabic, only lines already in the repository.
// No gate runs here and nothing is filed.
// usage: node lab/w-site-build/first-screen.mjs <out folder>
import fs from 'node:fs';
import path from 'node:path';
import { composeSite } from '../../tools/lib/site-build/compose.mjs';
import { copyAssets } from '../../tools/lib/site-build/step.mjs';
import { cropScreens } from '../../tools/lib/site-build/crop.mjs';
import { media } from '../../tools/lib/site-build/maker.mjs';
import { themeOf } from '../../tools/lib/site-build/theme.mjs';
import { uiWords } from '../../tools/lib/site-build/ui-words.mjs';
import { parseCopy } from '../../tools/lib/site-build/copy-parse.mjs';
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';

const out = path.resolve(process.argv[2]);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const filed = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/docs/website-concept.json', 'utf8'));
const concept = (filed.body ?? filed).landingConcepts[0];
const [headEn, headAr] = concept.headline.split(' / ');
const [brokers, marketing] = concept.message.split(/(?<=\.) /);
const shot = (dir, id, ext) =>
  `docs/briefs/site-v3-client/screens/${dir}/${id}.${ext}`;
const ids = concept.screenIds;
const files = ['docs/briefs/site-v3-client/brand/'
  + 'mubinflow-wordmark-paper.svg',
  ...ids.slice(0, 4).map((i) => shot('insurance-brokers', i, 'webp')),
  ...ids.slice(4).map((i) => shot('marketing', i, 'png'))];
// the staircase order of the concept's own hero text
const ORDER = ['broker-home', 'company-fleet', 'company-medical',
  'client-claims'];

const { footer, sectors } = SOURCE.en;
const ar = SOURCE.ar;
const demo = { en: 'Example: demo with fictional data' };
const group = (product, key, line, action, screens, to) => ({
  product: { en: product, ar: product }, live: { en: 'Live' }, note: demo,
  line: { en: line, ar: `${ar.sectors[key].line}` },
  action: { en: action, ar: ar.sectors[key].action }, screens, to });
const first = {
  groups: [
    group('MubinFlow - Insurance Brokers', 'insurance', brokers,
      'Book a MubinFlow - Insurance Brokers demo', ORDER,
      '/contact#form'),
    group(`MubinFlow - ${sectors.marketing.name}`, 'marketing', marketing,
      'Start MubinFlow - Marketing', ids.slice(4), '/marketing')],
  // "Home" in Arabic is the word the client line store already holds
  menu: [['Home', 'الرئيسية', '/'],
    ['Products', ar.footer.product, '/#products'],
    ['Marketing', ar.sectors.marketing.name, '/marketing'],
    ['About', ar.footer.about, '/about'],
    ['Contact', ar.footer.contact, '/contact']]
    .map(([en, arabic, to]) => ({ en, ar: arabic, to })),
};

const seo = { titleEn: 'MubinFlow', titleAr: 'MubinFlow',
  descriptionEn: brokers, descriptionAr: ar.footer.tagline };
const foot = (f) => `\n\n---\n\n${f.made}\n\n${f.licence}\n\n${f.copyright}`;
const page = (key, name, en, arabic) => ({ key, name,
  files: { en: `en/${key === 'home' ? 'index' : key}.html`,
    ar: `ar/${key === 'home' ? 'index' : key}.html` },
  copy: { seo, callsToAction: [] },
  doc: { en: parseCopy(en, name), ar: parseCopy(arabic, name) } });
const home = page('home', 'Home',
  `# ${headEn}\n\n${concept.message}\n\nEach MubinFlow product is a `
  + 'complete system for one sector, covering everything a business in that '
  + `sector needs.${foot(footer)}`,
  `# ${headAr}${foot(ar.footer)}`);
const stubs = ['marketing', 'about', 'contact'].map((k) =>
  page(k, k, `# ${k}`, `# ${k}`));
for (const [key, en, arabic] of [['privacy', footer.privacy,
  ar.footer.privacy], ['terms', footer.terms, ar.footer.terms]]) {
  const stub = page(key, en, `# ${en}`, `# ${arabic}`);
  stubs.push({ ...stub, legal: true, copy: { callsToAction: [],
    seo: { ...seo, titleAr: arabic } } });
}

const shown = media(await copyAssets(out, files), concept);
const { mark } = shown;
const screens = await cropScreens(out, shown.screens, ids);
const ctx = { out, pages: [home, ...stubs], languages: ['en', 'ar'],
  formKey: 'contact', brand: 'MubinFlow', screens, mark, hero: null,
  files: fs.readdirSync(path.join(out, 'assets')).map((f) => `assets/${f}`),
  words: await uiWords('QuotesDone Technologies'), first, scene: null,
  systemCss: '', origin: null,
  theme: themeOf(concept.palette, { accent: '#F7C948' }),
  plans: Object.fromEntries([home, ...stubs].map((p) => [p.key,
    { hero: 'type', heroScreen: null, sections: [], css: '' }])) };
const faults = await composeSite(ctx, { pages: ctx.pages,
  languages: ctx.languages }, { check: () => [], harden: false });
console.log(JSON.stringify([...faults].filter(([, f]) => f.length)));
