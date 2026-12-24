// A free stand-in order for the whole-site build (W-SITE-BUILD): a
// five-page website-brief and website-copy, a design the seats might
// answer, and nothing paid. Every Arabic string is read from Arabic
// already in the repository (the client's source.js and docs/link); the
// builder's author writes none.
import { CLIENT_APP } from './site-cta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const S = SOURCE.en.sectors;
const A = SOURCE.ar.sectors;
const F = SOURCE.ar.footer;

/** Arabic paragraphs already in the repository (docs/link), without the
 * bold marks: what happens when a client goes quiet, and approval. */
function termsAr() {
  const text = fs.readFileSync(path.join(ROOT,
    'docs/link/terms-silence.md'), 'utf8');
  return text.split(/\n\s*\n/).map((x) => x.trim())
    .filter((x) => /^\*\*[\u0600-\u06FF]/.test(x))
    .map((x) => x.replace(/\*\*[^*]+\*\*\s*/, '').replace(/\s+/g, ' '))
    .join(' ');
}

// the owner writes the brand "MubinFlow - <Product>" (LEDGER 4sv)
const branded = (t) => t.replace(/MubinFlow(?! - )/g,
  'MubinFlow - Marketing');
const made = branded(F.made);
const LIVE = `- ${A.insurance.name}\n- ${A.marketing.name}`;

const SENT = /(?<=[.!?؟])\s+/;
/** Whole sentences, none naming "AI" (4kl). */
const sentences = (...texts) => texts.flatMap((t) => t.split(SENT))
  .map((t) => t.trim()).filter((t) => t && !/\bAI\b|الذكاء/.test(t));

const AR = sentences(A.insurance.line, F.tagline, termsAr(),
  A.marketing.line);
const EN = sentences('MubinFlow - Insurance Brokers keeps client records, '
  + 'renewal reminders, quotations from several insurers, premiums, '
  + 'commissions and claims in one system for UAE insurance brokers. It '
  + 'is one of a family of systems, one for each UAE sector, made in Dubai '
  + 'by QuotesDone Technologies. Your order includes two rounds of '
  + 'changes. If seven days pass after the last round and you have not '
  + 'approved the site, we do not treat it as approved. We write to you '
  + 'and ask what exactly is wrong. A senior member of our team reads '
  + 'your answer before anything is done.', 'MubinFlow - Marketing uses '
  + 'smart specialists to make your social posts, ads, logos, websites '
  + 'and SEO and GEO content. That means being found on Google and named '
  + 'in smart answer engines. You approve every piece of work before it is '
  + 'used. You can see what each one cost.');

const count = (t) => t.split(/\s+/).length;

/** The i-th answer block: whole sentences, 40 to 60 words, and a different
 * run for every i (a paragraph repeated on two pages is refused). */
function block(pool, i) {
  const step = 1 + Math.floor(i / pool.length);
  let out = '';
  for (let k = 0; k < pool.length && count(out) < 40; k += 1) {
    const next = pool[(i + k * step) % pool.length];
    if (count(`${out} ${next}`) <= 60) out = `${out} ${next}`.trim();
  }
  return out;
}

const md = (h1, lead, sections, footer = '') => [`# ${h1}`, lead,
  ...sections.map(([h, ...rest]) => [`## ${h}`, ...rest].join('\n\n')),
  ...(footer ? [`---\n\n${footer}`] : [])].join('\n\n');

const cta = (en, ar, destination) => ({ label: { en, ar }, destination });
const DEMO = cta('Book a demo', A.insurance.action, '/contact');
const START = cta('Start a request', `${A.marketing.action} ${A.marketing
  .name}`, CLIENT_APP);

const seo = (te, ta, de, da) => ({ titleEn: te, titleAr: ta,
  descriptionEn: de.slice(0, 155), descriptionAr: da.slice(0, 155) });

const page = (o) => ({ purpose: o.purpose, gloss: 'stand-in', evidence: [],
  ...o });

const FOOT_EN = [branded(SOURCE.en.footer.made), SOURCE.en.footer.licence,
  SOURCE.en.footer.copyright].join('\n\n');
const FOOT_AR = `${made}\n\n${F.licence}\n\n${F.copyright}`;

/** The copy as the writers give its pages, before it is held by code. */
export const flatCopy = () => {
  let e = 0;
  let a = 0;
  const en = () => block(EN, e++);
  const ar = () => block(AR, a++);
  return { brief: {}, claimsList: [], selfCheck: {},
  languageSwitch: { ar: 'العربية', en: 'English' },
  contactForm: { product: { en: 'Product', ar: F.product } },
  pages: [
    page({ heading: 'Home', path: '/', purpose: 'say what MubinFlow is',
      callsToAction: [DEMO, START],
      english: md('Business systems built for the work you do', en(), [
        [S.insurance.name, en()],
        [S.marketing.name, en()],
        ['Systems you can use today', en(),
          '- Insurance Brokers\n- Marketing'],
        ['You approve every piece of work', en()]], FOOT_EN),
      arabic: md(F.tagline, ar(), [[A.insurance.name, ar()],
        [A.marketing.name, ar()], [F.product, ar(), LIVE],
        [F.about, ar()]], FOOT_AR),
      seo: seo('Business systems for the UAE', F.tagline.slice(0, 40),
      en(), ar()) }),
    page({ heading: 'Insurance Brokers', path: '/insurance-brokers',
      purpose: 'show the live insurance system', callsToAction: [DEMO],
      english: md('One system for UAE insurance brokers', en(), [
        ['Client records and renewals', en()],
        ['Quotations and premiums', en(),
          '- Client records\n- Renewal reminders\n- Quotations\n- Claims'],
        ['Claims and commissions', en()],
        ['See it working', en()]]),
      arabic: md(A.insurance.name, ar(), [[F.tagline, ar()],
        [F.product, ar(), LIVE],
        [F.company, ar()], [F.about, ar()]]),
      seo: seo('MubinFlow - Insurance Brokers', A.insurance.name, en(),
        ar()) }),
    page({ heading: 'Marketing', path: '/marketing',
      purpose: 'explain the marketing service', callsToAction: [START],
      english: md('Marketing you approve before it is used', en(), [
        ['What the specialists make', en(),
          '- Social posts\n- Ads\n- Logos\n- Websites\n- SEO and GEO content'],
        ['How you stay in control', en()],
        ['Start a request', en()]]),
      arabic: md(A.marketing.name, ar(), [
        [F.product, ar(), LIVE], [F.about, ar()],
        [F.contact, ar()]]),
      seo: seo('MubinFlow - Marketing', A.marketing.name,
        en(), ar()) }),
    page({ heading: 'About', path: '/about', purpose: 'who makes it',
      callsToAction: [DEMO],
      english: md('Made in Dubai by QuotesDone Technologies', en(), [
        ['A family of systems', en()], ['What you can expect', en()],
        ['The company', en(), '- QuotesDone Technologies\n- Dubai, United '
          + 'Arab Emirates\n- DET Dubai Trader Licence No. 1633275']]),
      arabic: md(F.about, ar(), [[F.tagline, ar()], [F.contact, ar()],
        [F.company, ar(), `- ${made}\n- ${F.licence}\n- ${F.copyright}`]]),
      seo: seo('About the company', F.about, en(), ar()) }),
    page({ heading: 'Contact', path: '/contact', purpose: 'take an enquiry',
      callsToAction: [cta('Send an enquiry', F.contact, '#form')],
      english: md('Tell us what your company does', en(), [
        ['What happens next', en()]]),
      arabic: md(F.contact, ar(), [[F.about, ar()]]),
      seo: seo('Contact the team', F.contact, en(),
        ar()) }),
  ] };
};

export const copyFixture = () => marketingCopyByLanguage(flatCopy());

export const briefFixture = () => ({ goals: [], pages: [
  ['Home', 'say what MubinFlow is', 'book a demo'],
  ['Insurance Brokers', 'show the live system', 'book a demo'],
  ['Marketing', 'explain the service', 'start a request'],
  ['About', 'who makes it', 'book a demo'],
  ['Contact', 'take an enquiry', 'send the form']].map(([name, purpose,
  action]) => ({ name, purpose, action, priority: 'must' })),
languages: { languages: ['English', 'Modern Standard Arabic'],
  bothOn: 'every page', defaultLanguage: 'English' } });

export const SCREENS = ['broker-insurance', 'broker-home', 'client-claims',
  'company-overview'];

const CSS = {
  system: '.sec h2{max-width:22ch}\n.band .wrap{border-color:var(--accent)}',
  home: '.hero-stage h1{font-size:clamp(2.8rem,8.4vw,7rem);max-width:15ch}\n'
    + '.sec.rows li{font-size:clamp(1.4rem,2.4vw,2rem)}',
  'insurance-brokers': '.sec.show h2{font-size:clamp(1.6rem,3vw,2.4rem)}',
  // the seat's own layout: an oversized heading over two offset columns
  about: '.x-big h2{font-size:clamp(2.4rem,7vw,5.5rem);max-width:14ch}\n'
    + '.x-cols{display:grid;gap:2rem;margin-block-start:2rem}\n'
    + '.x-first p{font-size:clamp(1.3rem,2vw,1.8rem);color:var(--ink)}\n'
    + '@media(min-width:56rem){.x-cols{grid-template-columns:6fr 5fr}'
    + '.x-rest{padding-block-start:6rem}}',
};

const OWN = '<div class="x-big">{{h}}</div><div class="x-cols">'
  + '<div class="x-first rv">{{lead}}</div><div class="x-rest rv">{{more}}'
  + '{{list}}</div></div>';

const sec = (layout, screen = null) => ({ layout, screen });
const PLANS = {
  home: { hero: 'stage', heroScreen: 'broker-insurance', sections: [
    sec('showcase', 'broker-home'), sec('prose'), sec('rows'), sec('band')] },
  'insurance-brokers': { hero: 'split', heroScreen: 'broker-home',
    sections: [sec('showcase', 'client-claims'), sec('rows'),
      sec('showcase', 'company-overview'), sec('band')] },
  marketing: { hero: 'type', heroScreen: null, sections: [sec('steps'),
    sec('statement'), sec('band')] },
  about: { hero: 'type', heroScreen: null, sections: [{ html: OWN },
    sec('statement'), sec('rows')] },
  contact: { hero: 'type', heroScreen: null, sections: [sec('prose')] },
};

/** The stand-in seat's draft answer: a design by the unit's name. */
export function standInAsk(log = []) {
  return async ({ unit, model }) => {
    log.push(unit);
    const key = String(unit).replace(/^page-/, '');
    const json = unit === 'design-pass' ? { faults: [{ page: 'marketing',
      say: 'the statement reads small; give it more scale' }] }
      : unit === 'system' ? { ground: 'dark', accent: '#F7C948',
      scene: 'shader-light', css: CSS.system }
      : { ...PLANS[key], css: CSS[key] ?? '' };
    return { text: JSON.stringify(json), model, costUsd: 0 };
  };
}
