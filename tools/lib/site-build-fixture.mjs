// A free stand-in order for the whole-site build (W-SITE-BUILD): a
// five-page website-brief and website-copy, a design the seats might
// answer, and nothing paid. The wording is the made client's.
import { CLIENT_APP } from './site-cta.mjs';
import { SOURCE, TERMS_AR } from '../fixtures/made-build-words.mjs';
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const S = SOURCE.en.sectors;
const A = SOURCE.ar.sectors;
const F = SOURCE.ar.footer;
const LIVE = `- ${A.stock.name}\n- ${A.bookings.name}`;

const SENT = /(?<=[.!?؟])\s+/;
/** Whole sentences, none naming "AI" (4kl). */
const sentences = (...texts) => texts.flatMap((t) => t.split(SENT))
  .map((t) => t.trim()).filter((t) => t && !/\bAI\b|الذكاء/.test(t));

const AR = sentences(A.stock.line, F.tagline, TERMS_AR, A.bookings.line);
const EN = sentences('Nakhla - Stock keeps the items of a shop, what is '
  + 'running low, orders to several suppliers, invoices and counts in one '
  + 'system for UAE shops. It is one of a family of systems, one for each '
  + 'UAE sector, made in Sharjah by Nakhla Software. Your order includes '
  + 'two rounds of changes. If seven days pass after the last round and you '
  + 'have not approved the site, we do not treat it as approved. We write '
  + 'to you and ask what exactly is wrong. A senior member of our team '
  + 'reads your answer before anything is done.', 'Nakhla - Bookings holds '
  + 'the diary of a clinic, sends each reminder, takes a change of time and '
  + 'shows every member of staff their own day. You can see what was '
  + 'booked, moved or missed, and by whom. Each change keeps its date.');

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
const DEMO = cta('Book a demo', A.stock.action, '/contact');
const START = cta('Start a request', `${A.bookings.action} ${A.bookings
  .name}`, CLIENT_APP);

const seo = (te, ta, de, da) => ({ titleEn: te, titleAr: ta,
  descriptionEn: de.slice(0, 155), descriptionAr: da.slice(0, 155) });

const page = (o) => ({ purpose: o.purpose, gloss: 'stand-in', evidence: [],
  ...o });

const FOOT_EN = [SOURCE.en.footer.made, SOURCE.en.footer.licence,
  SOURCE.en.footer.copyright].join('\n\n');
const FOOT_AR = `${F.made}\n\n${F.licence}\n\n${F.copyright}`;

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
    page({ heading: 'Home', path: '/', purpose: 'say what Nakhla is',
      callsToAction: [DEMO, START],
      english: md('Business systems built for the work you do', en(), [
        [S.stock.name, en()],
        [S.bookings.name, en()],
        ['Systems you can use today', en(),
          '- Stock\n- Bookings'],
        ['You approve every piece of work', en()]], FOOT_EN),
      arabic: md(F.tagline, ar(), [[A.stock.name, ar()],
        [A.bookings.name, ar()], [F.product, ar(), LIVE],
        [F.about, ar()]], FOOT_AR),
      seo: seo('Business systems for the UAE', F.tagline.slice(0, 40),
      en(), ar()) }),
    page({ heading: 'Stock', path: '/stock',
      purpose: 'show the live stock system', callsToAction: [DEMO],
      english: md('One system for the stock of a shop', en(), [
        ['Items and what runs low', en()],
        ['Orders and suppliers', en(),
          '- Items\n- Low stock\n- Orders\n- Counts'],
        ['Invoices and counts', en()],
        ['See it working', en()]]),
      arabic: md(A.stock.name, ar(), [[F.tagline, ar()],
        [F.product, ar(), LIVE],
        [F.company, ar()], [F.about, ar()]]),
      seo: seo('Nakhla - Stock', A.stock.name, en(),
        ar()) }),
    page({ heading: 'Bookings', path: '/bookings',
      purpose: 'explain the bookings system', callsToAction: [START],
      english: md('A diary the whole clinic reads', en(), [
        ['What the diary holds', en(),
          '- Visits\n- Reminders\n- Changes\n- Staff days'],
        ['How you stay in control', en()],
        ['Start a request', en()]]),
      arabic: md(A.bookings.name, ar(), [
        [F.product, ar(), LIVE], [F.about, ar()],
        [F.contact, ar()]]),
      seo: seo('Nakhla - Bookings', A.bookings.name,
        en(), ar()) }),
    page({ heading: 'About', path: '/about', purpose: 'who makes it',
      callsToAction: [DEMO],
      english: md('Made in Sharjah by Nakhla Software', en(), [
        ['A family of systems', en()], ['What you can expect', en()],
        ['The company', en(), '- Nakhla Software\n- Sharjah, United '
          + 'Arab Emirates\n- Made-up Licence No. 0000000']]),
      arabic: md(F.about, ar(), [[F.tagline, ar()], [F.contact, ar()],
        [F.company, ar(), `- ${F.made}\n- ${F.licence}\n- ${F.copyright}`]]),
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
  ['Home', 'say what Nakhla is', 'book a demo'],
  ['Stock', 'show the live system', 'book a demo'],
  ['Bookings', 'explain the service', 'start a request'],
  ['About', 'who makes it', 'book a demo'],
  ['Contact', 'take an enquiry', 'send the form']].map(([name, purpose,
  action]) => ({ name, purpose, action, priority: 'must' })),
languages: { languages: ['English', 'Modern Standard Arabic'],
  bothOn: 'every page', defaultLanguage: 'English' } });

export const SCREENS = ['stock-home', 'stock-list', 'bookings-day',
  'bookings-form'];

const CSS = {
  system: '.sec h2{max-width:22ch}\n.band .wrap{border-color:var(--accent)}',
  home: '.hero-stage h1{font-size:clamp(2.8rem,8.4vw,7rem);max-width:15ch}\n'
    + '.sec.rows li{font-size:clamp(1.4rem,2.4vw,2rem)}',
  stock: '.sec.show h2{font-size:clamp(1.6rem,3vw,2.4rem)}',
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
  home: { hero: 'stage', heroScreen: 'stock-home', sections: [
    sec('showcase', 'stock-list'), sec('prose'), sec('rows'), sec('band')] },
  stock: { hero: 'split', heroScreen: 'stock-list',
    sections: [sec('showcase', 'bookings-day'), sec('rows'),
      sec('showcase', 'bookings-form'), sec('band')] },
  bookings: { hero: 'type', heroScreen: null, sections: [sec('steps'),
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
    const json = unit === 'design-pass' ? { faults: [{ page: 'bookings',
      say: 'the statement reads small; give it more scale' }] }
      : unit === 'system' ? { ground: 'dark', accent: '#F7C948',
      scene: 'picture', css: CSS.system }
      : { ...PLANS[key], css: CSS[key] ?? '' };
    return { text: JSON.stringify(json), model, costUsd: 0 };
  };
}
