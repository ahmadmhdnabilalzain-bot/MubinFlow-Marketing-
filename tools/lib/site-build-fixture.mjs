// A free stand-in order for the whole-site build (W-SITE-BUILD): a
// five-page website-brief and website-copy, a design the seats might
// answer, and nothing paid. Every Arabic string is read from Arabic
// already in the repository (the client's source.js and docs/link); the
// builder's author writes none.
import fs from 'node:fs';
import path from 'node:path';
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const S = SOURCE.en.sectors;
const A = SOURCE.ar.sectors;
const F = SOURCE.ar.footer;

/** The approval paragraph of docs/link/terms-silence.md, without the
 * bold marks: Arabic already in the repository. */
function approvalAr() {
  const text = fs.readFileSync(path.join(ROOT,
    'docs/link/terms-silence.md'), 'utf8');
  const p = text.split(/\n\s*\n/).find((x) => /^[^A-Za-z]*\*\*/.test(x
    .trim()) && x.includes('7'));
  const all = p.replace(/\*\*[^*]+\*\*\s*/, '').replace(/\s+/g, ' ').trim();
  // whole sentences up to the answer block's length
  let out = '';
  for (const one of all.split(/(?<=\.)\s+/)) {
    if (`${out} ${one}`.trim().split(/\s+/).length > 60) break;
    out = `${out} ${one}`.trim();
  }
  return out;
}

// the owner writes the brand "MubinFlow - <Product>" (LEDGER 4sv)
const branded = (t) => t.replace(/MubinFlow(?! - )/g,
  'MubinFlow - Marketing');
const made = branded(F.made);
const P = {
  // the marketing line's last sentence: the rest names "AI" (4kl)
  mk: `${A.marketing.line.split(/\.\s+/).at(-1)}. ${F.tagline} ${made} `
    + `${F.licence}. ${F.tagline}`,
  ib: `${A.insurance.line} ${F.tagline} ${made} ${F.licence}`,
  ok: approvalAr(),
};

const E = {
  mk: 'MubinFlow - Marketing uses smart specialists to make your social posts, '
    + 'ads, logos, websites and SEO and GEO content, which means being '
    + 'found on Google and named in smart answer engines. You approve '
    + 'every piece of work before it is used, and you can see what each '
    + 'one cost.',
  ib: 'MubinFlow - Insurance Brokers keeps client records, renewal '
    + 'reminders, quotations from several insurers, premiums, commissions '
    + 'and claims in one system for UAE insurance brokers. It is one of a '
    + 'family of systems, one for each UAE sector, made in Dubai by '
    + 'QuotesDone Technologies.',
  ok: 'Your order includes two rounds of changes. If seven days pass after '
    + 'the last round and you have not approved the site, we do not treat '
    + 'it as approved. We write to you and ask what exactly is wrong, and a '
    + 'senior member of our team reads your answer before anything is done.',
};

const names = (s, keys) => keys.map((k) => `- ${s[k].name}`).join('\n');
const SOON = ['projects', 'legal', 'fnb', 'events', 'facilities',
  'factories'];

const md = (h1, lead, sections, footer = '') => [`# ${h1}`, lead,
  ...sections.map(([h, ...rest]) => [`## ${h}`, ...rest].join('\n\n')),
  ...(footer ? [`---\n\n${footer}`] : [])].join('\n\n');

const cta = (en, ar, destination) => ({ label: { en, ar }, destination });
const DEMO = cta('Book a demo', A.insurance.action, '/contact');
const START = cta('Start a request', `${A.marketing.action} ${A.marketing
  .name}`, '/marketing');

const seo = (te, ta, de, da) => ({ titleEn: te, titleAr: ta,
  descriptionEn: de.slice(0, 155), descriptionAr: da.slice(0, 155) });

const page = (o) => ({ purpose: o.purpose, gloss: 'stand-in', evidence: [],
  ...o });

const FOOT_EN = [branded(SOURCE.en.footer.made), SOURCE.en.footer.licence,
  SOURCE.en.footer.copyright].join('\n\n');
const FOOT_AR = `${made}\n\n${F.licence}\n\n${F.copyright}`;

export const copyFixture = () => ({ brief: {}, claimsList: [], selfCheck: {},
  pages: [
    page({ heading: 'Home', path: '/', purpose: 'say what MubinFlow is',
      callsToAction: [DEMO, START],
      english: md('Business systems built for the work you do', E.ib, [
        [S.insurance.name, E.ib],
        [S.marketing.name, E.mk],
        ['Coming soon', E.mk, names(S, SOON)],
        ['You approve every piece of work', E.ok]], FOOT_EN),
      arabic: md(F.tagline, P.ib, [[A.insurance.name, P.ib],
        [A.marketing.name, P.mk], [F.product, P.mk, names(A, SOON)],
        [F.about, P.ok]], FOOT_AR),
      seo: seo('Business systems for the UAE', F.tagline.slice(0, 40),
      E.ib, P.ib) }),
    page({ heading: 'Insurance Brokers', path: '/insurance-brokers',
      purpose: 'show the live insurance system', callsToAction: [DEMO],
      english: md('One system for UAE insurance brokers', E.ib, [
        ['Client records and renewals', E.ib],
        ['Quotations and premiums', E.ib,
          '- Client records\n- Renewal reminders\n- Quotations\n- Claims'],
        ['Claims and commissions', E.ib],
        ['See it working', E.ok]]),
      arabic: md(A.insurance.name, P.ib, [[F.tagline, P.ib],
        [F.product, P.ib, names(A, SOON.slice(0, 4))],
        [F.company, P.ib], [F.about, P.ok]]),
      seo: seo('MubinFlow - Insurance Brokers', A.insurance.name, E.ib,
        P.ib) }),
    page({ heading: 'Marketing', path: '/marketing',
      purpose: 'explain the marketing service', callsToAction: [START],
      english: md('Marketing you approve before it is used', E.mk, [
        ['What the specialists make', E.mk,
          '- Social posts\n- Ads\n- Logos\n- Websites\n- SEO and GEO content'],
        ['How you stay in control', E.ok],
        ['Start a request', E.mk]]),
      arabic: md(A.marketing.name, P.mk, [
        [F.product, P.mk, names(A, SOON.slice(0, 5))], [F.about, P.ok],
        [F.contact, P.mk]]),
      seo: seo('MubinFlow - Marketing', A.marketing.name,
        E.mk, P.mk) }),
    page({ heading: 'About', path: '/about', purpose: 'who makes it',
      callsToAction: [DEMO],
      english: md('Made in Dubai by QuotesDone Technologies', E.ib, [
        ['A family of systems', E.ib], ['What you can expect', E.ok],
        ['The company', E.ib, '- QuotesDone Technologies\n- Dubai, United '
          + 'Arab Emirates\n- DET Dubai Trader Licence No. 1633275']]),
      arabic: md(F.about, P.ib, [[F.tagline, P.ib], [F.contact, P.ok],
        [F.company, P.ib, `- ${made}\n- ${F.licence}\n- ${F.copyright}`]]),
      seo: seo('About the company', F.about, E.ib, P.ib) }),
    page({ heading: 'Contact', path: '/contact', purpose: 'take an enquiry',
      callsToAction: [cta('Send an enquiry', F.contact, '#form')],
      english: md('Tell us what your company does', E.ib, [
        ['What happens next', E.ok]]),
      arabic: md(F.contact, P.ib, [[F.about, P.ok]]),
      seo: seo('Contact the team', F.contact, E.ib,
        P.ib) }),
  ] });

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
};

const sec = (layout, screen = null) => ({ layout, screen });
const PLANS = {
  home: { hero: 'stage', heroScreen: 'broker-insurance', sections: [
    sec('showcase', 'broker-home'), sec('prose'), sec('rows'), sec('band')] },
  'insurance-brokers': { hero: 'split', heroScreen: 'broker-home',
    sections: [sec('showcase', 'client-claims'), sec('rows'),
      sec('showcase', 'company-overview'), sec('band')] },
  marketing: { hero: 'type', heroScreen: null, sections: [sec('steps'),
    sec('statement'), sec('band')] },
  about: { hero: 'type', heroScreen: null, sections: [sec('prose'),
    sec('statement'), sec('rows')] },
  contact: { hero: 'type', heroScreen: null, sections: [sec('prose')] },
};

/** The stand-in seat's draft answer: a design by the unit's name. */
export function standInAsk(log = []) {
  return async ({ unit, model }) => {
    log.push(unit);
    const key = String(unit).replace(/^page-/, '');
    const json = unit === 'system' ? { ground: 'dark', accent: '#F7C948',
      scene: 'shader-light', css: CSS.system }
      : { ...PLANS[key], css: CSS[key] ?? '' };
    return { text: JSON.stringify(json), model, costUsd: 0 };
  };
}
