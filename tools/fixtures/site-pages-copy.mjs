// A stand-in website-copy for the inner pages, free to build and clean
// under site-guard's word bans. Arabic strings are ones already in the
// repository (source.js, client lines): none is written here.
import { LIVE } from '../lib/website-order.mjs';
import fs from 'node:fs';
import { CLIENT_APP } from '../lib/site-cta.mjs';
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';
import { briefFixture, flatCopy } from
  '../lib/site-build-fixture.mjs';
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const AR = SOURCE.ar;
const BROKERS = 'MubinFlow - Insurance Brokers';
const MARKETING = 'MubinFlow - Marketing';
// "price quotes" reads as a price to the document rules: left out here
const PARTS = AR.sectors.insurance.line.split('، ')
  .filter((part) => !part.includes('الأسعار'));
const LINE = PARTS.join('، ');
const both = (en, ar) => ({ en, ar });
/** Sentences joined by one full stop each. */
const joined = (list) => list.map((t) => t.replace(/\.$/, '')).join('. ');

export const firstScreenFixture = () => ({
  headline: both('See complete business systems built for the work you do.',
    AR.footer.tagline),
  lead: both(`${BROKERS} brings every side of a brokerage into view. `
    + `${MARKETING} covers your company's marketing needs from one place.`,
  AR.footer.tagline),
  actions: [{ product: BROKERS,
    label: both(`Book a ${BROKERS} demo`, 'طلب عرض توضيحي') },
  { product: MARKETING,
    label: both(`Start ${MARKETING}`, `ابدأ ${MARKETING}`) }],
  products: [BROKERS, MARKETING],
  liveMark: both('Live', 'متاح'),
  demoLabel: both('Example: demo with fictional data', 'عرض توضيحي'),
  menu: [both('Home', 'الصفحة الرئيسية'),
    both('Products', AR.footer.product),
    both('Marketing', AR.sectors.marketing.name),
    both('About', AR.footer.about), both('Contact', AR.footer.contact)],
});

const EN = {
  lead: 'MubinFlow - Insurance Brokers keeps client records, renewals, '
    + 'premiums, commissions and claims in one system for UAE insurance '
    + 'brokers, with separate views for the brokerage team, for company '
    + 'clients and for people who hold their own cover. Each of them sees '
    + 'only their own screens.',
  sections: [
    ['The book of business', 'The broker home shows policies in force, '
      + 'annual premium, renewals due in the next weeks and the items that '
      + 'need attention, such as overdue premiums and expiring client '
      + 'documents. The team opens each item from the same screen where '
      + 'the day starts.'],
    ['Claims, followed to the end', 'A person with cover starts a claim '
      + 'by saying what happened, then follows it on the claims screen. '
      + 'Each claim shows its number, the insurer, the date it was filed, '
      + 'its status and the amount claimed, so questions have one place '
      + 'to go.'],
    ['A company fleet, in order', 'A company client sees its vehicles, '
      + 'when cover ends and what the yearly cost is. Registration dates '
      + 'that are close or past are marked. A request to add or remove a '
      + 'vehicle starts from the same screen and reaches the brokerage '
      + 'team.'],
    ['Group medical cover', 'The group medical screen lists members, '
      + 'employees and dependants in cover, with joining dates. A company '
      + 'client asks to add a joiner, a newborn or a leaver from there. '
      + 'Medical detail and claims stay private to each employee on their '
      + 'own screen.'],
  ],
};

const md = (h1, lead, sections) => [`# ${h1}`, lead,
  ...sections.map(([h, p]) => `## ${h}\n\n${p}`)].join('\n\n');

const brokersPage = (base) => ({ ...base,
  english: md('One system for UAE insurance brokers', EN.lead, EN.sections),
  arabic: md(AR.sectors.insurance.name, arOwn(6),
    PARTS.slice(0, 4).map((h, i) => [h, arOwn(7 + i)])),
  callsToAction: [{ label: both('Book a demo', 'طلب عرض توضيحي'),
    destination: '/contact?product=insurance-brokers#form' }],
});

const MK = {
  lead: `${MARKETING} brings your company's social posts, ads, logos, `
    + 'website and search content into one place. Specialists prepare each '
    + 'piece from your own brief. You see it, ask for what should be '
    + 'different and approve it before anybody outside your company can '
    + 'see it anywhere.',
  sections: [
    ['A calendar of what goes out', 'The content calendar shows every '
      + 'post and ad by day, with its channel and where it stands. You '
      + 'open a piece from the calendar, read it as your audience would, '
      + 'and approve it or send it back with a note saying what should be '
      + 'different before it goes out.'],
    ['Concepts before production', 'The concepts screen shows the '
      + 'directions prepared for a campaign side by side, with the words '
      + 'and the picture of each. You choose one direction before the '
      + 'pieces are produced, and the cost of each piece of work is shown '
      + 'to you on the same screen as the work itself.'],
  ],
};

// Arabic: the repository's own sentences, in an order no other page uses
const marketingPage = (base) => ({ ...base,
  callsToAction: [{ label: both(`Start ${MARKETING}`, `ابدأ ${MARKETING}`),
    destination: CLIENT_APP }],
  english: md('Marketing you approve before it is used', MK.lead,
    MK.sections),
  arabic: md(AR.sectors.marketing.name, arOwn(11),
    [[AR.footer.product, arOwn(12)], [AR.footer.about, arOwn(13)]]),
});

const AIM = 'We aim to be the strongest and most advanced software solution '
  + 'provider in the region.';

// each block its own run of the gated store's sentences, so no page
// repeats another and no phrase is stuffed
const STORE = JSON.parse(fs.readFileSync(new URL(
  '../../org/client-arabic/ar.json', import.meta.url), 'utf8'));
const PLAIN = /^[\u0600-\u06FF\s\u060C.]{25,120}$/;
// a word ending in a kaf addresses one person: the copy gate refuses it
const SINGULAR = /ك(?![\u0621-\u064A])/;
const POOL = [...new Set(Object.values(STORE).flatMap((g) => Object.values(g))
  .map((v) => [v].flat().join('')).filter((v) => PLAIN.test(v)
    && !SINGULAR.test(v) && !/الإمارات|سعر|شهادة|قريب/.test(v)))];
// block `n` takes the n-th run of 8, so no two blocks share a sentence
const arOwn = (n) => joined(POOL.slice((n - 1) * 8, n * 8))
  .split(/\s+/).slice(0, 59).join(' ');

const aboutPage = (base) => ({ ...base,
  english: md('One business solution, built sector by sector',
    'QuotesDone Technologies, in Dubai, makes complete business systems, '
    + 'each shaped for the work of one sector. MubinFlow - Insurance Brokers '
    + 'serves the brokerage, its company clients and the people who hold '
    + 'cover. MubinFlow - Marketing covers the marketing of a company from '
    + 'one place, with its owner approving the work.', [
    ['What the company is', 'An all-in-one business solution, built sector '
      + 'by sector. Each system is shaped around the daily work of its '
      + 'sector, so the people who do that work find their own screens and '
      + 'their own words in it. The same company makes each system and '
      + 'looks after it in Dubai.'],
    ['Vision', `${AIM} The way there is one sector at a time: learn how the `
      + 'work of a sector is really done, build the whole system that work '
      + 'needs, and keep improving it with the people who use it each day.'],
  ]),
  arabic: md(AR.footer.about, arOwn(1),
    [[AR.footer.product, arOwn(2)], [AR.footer.contact, arOwn(3)]]),
  callsToAction: [{ label: both('Open the contact form', AR.footer.contact),
    destination: '/contact#form' }],
});

const contactPage = (base) => ({ ...base,
  english: md('Ask for a demo or send an enquiry', 'Choose the product, say '
    + 'whether you want a demo or have an enquiry, and tell us what your '
    + 'company does. The form asks for your name, your email address and '
    + 'your message. For a request about your personal data, choose Privacy '
    + 'request as the subject.', []),
  arabic: md(AR.footer.contact, arOwn(5), []),
});

const CLEAN = { '/insurance-brokers': brokersPage,
  '/marketing': marketingPage, '/about': aboutPage,
  '/contact': contactPage };

/** The signed footer, exactly. */
export const FOOTER = ['MubinFlow is made by QuotesDone Technologies, Dubai, '
  + 'United Arab Emirates.', 'DET Dubai Trader Licence No. 1633275',
'\u00a9 2026 QuotesDone Technologies'];
const signed = (page) => (page.path === '/' ? { ...page, english:
  `${page.english.split('\n\n---\n\n')[0]}\n\n---\n\n${
    FOOTER.join('\n\n')}` } : page);

const contactFixture = () => ({
  name: both('Full name', 'الاسم الكامل'),
  email: both('Email address', 'البريد الإلكتروني'),
  subject: both('Subject', AR.footer.product),
  question: both('What would you like?', 'ماذا تريد؟'),
  demo: both('A demo', 'طلب عرض توضيحي'),
  enquiry: both('An enquiry', 'استفسار'),
  privacy: both('Privacy request', 'طلب متعلق بالخصوصية'),
  message: both('Your message', 'رسالتك'),
  consent: both('I agree that my name, email address and message are used '
    + 'to answer this request, including processing outside the UAE by the '
    + 'hosting provider.', AR.footer.tagline),
  send: both('Send', 'إرسال'),
  success: both('Thank you. We have your message.', 'وصلتنا رسالتك'),
  invalid: both('Please fill in the marked fields.', AR.footer.tagline),
  failed: both('Your message was not sent. Please try again.',
    AR.footer.tagline),
  product: both('Product', AR.footer.product),
});

const filed = (doc, lang) => fs.readFileSync(new URL(
  `../../${LIVE}/docs/legal/${doc}.${lang}.txt`,
  import.meta.url), 'utf8');

/** A legal page carries the client's filed text, as it stands. */
const legalPage = (heading, titleAr) => ({ heading, path:
  `/${heading.toLowerCase()}`, purpose: 'read the text', gloss: 'filed',
evidence: [], callsToAction: [],
english: filed(heading.toLowerCase(), 'en'),
arabic: filed(heading.toLowerCase(), 'ar'),
seo: { titleEn: heading, titleAr, descriptionEn: `${heading} of use`,
  descriptionAr: titleAr } });

// each text opens with its own title
const titled = (doc) => filed(doc, 'ar').split('\n')[0].replace(/^#+\s*/, '');

const LEGAL = () => [legalPage('Privacy', titled('privacy')),
  legalPage('Terms', titled('terms'))];

export const pagesBriefFixture = () => {
  const brief = briefFixture();
  brief.pages.push(...LEGAL().map((p) => ({ name: p.heading,
    purpose: p.purpose, action: 'read', priority: 'must' })));
  return brief;
};

// three questions on each product page, no sentence on two pages
const ASK = ['Who uses it?', 'What does a day start with?',
  'What can a client see?'];
const answer = (name, i) => `${name}, answer ${i + 1}: the team opens the `
  + 'work of the day on one screen, each person sees only what belongs to '
  + 'them, every step keeps its date and status, and anything that waits '
  + 'for a decision is shown first so nothing is left behind by mistake '
  + 'on a busy morning.';
// Arabic answers: runs of the store's words in reverse sentence order, so
// none matches a page's own block
const BACK = joined([...POOL].reverse()).split(/\s+/);
const arAnswer = (n) => BACK.slice(n * 50, n * 50 + 50).join(' ');
const FAQ_AT = { [BROKERS]: 0, [MARKETING]: 3 };

function withFaq(pages) {
  for (const [path, name] of [['/insurance-brokers', BROKERS],
    ['/marketing', MARKETING]]) {
    const page = pages.find((p) => p.path === path);
    page.faq = ASK.map((q, i) => ({
      question: both(`${q} (${name})`, AR.footer.product),
      answer: both(answer(name, i), arAnswer(FAQ_AT[name] + i)) }));
  }
}

/** The concept's own home sections, the switch and the product choice. */
function homeKeys(products) {
  return {
    home: { about: { heading: both('Who makes it', AR.footer.about),
      text: both('QuotesDone Technologies, in Dubai, makes each system '
        + 'around the work of one sector.', AR.footer.tagline) },
    products: products.map((product) => ({ product,
      line: both(`${product}, in one place.`, AR.footer.tagline) })),
    closing: { heading: both('Talk to the team', AR.footer.contact) } },
    languageSwitch: { ar: 'العربية', en: 'English' },
  };
}

/** The five-page fixture with the first screen and clean product pages. */
export function pagesCopyFixture() {
  const copy = flatCopy();
  copy.firstScreen = firstScreenFixture();
  copy.contactForm = contactFixture();
  Object.assign(copy, homeKeys([BROKERS, MARKETING]));
  copy.pages = copy.pages.map((p) => signed(CLEAN[p.path]?.(p) ?? p));
  withFaq(copy.pages);
  copy.pages.push(...LEGAL());
  return marketingCopyByLanguage(copy);
}

export { briefFixture };
