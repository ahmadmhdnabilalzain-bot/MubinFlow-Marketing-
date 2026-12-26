// A stand-in website-copy for the inner pages, free to build and clean
// under site-guard's word bans, in the made client's words; its inner-page
// Arabic is runs of the gated store's sentences.
import fs from 'node:fs';
import { CLIENT_APP } from '../lib/site-cta.mjs';
import { LEGAL_TEXT, SOURCE } from './made-build-words.mjs';
import { briefFixture, flatCopy } from
  '../lib/site-build-fixture.mjs';
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const AR = SOURCE.ar;
const STOCK = 'Nakhla - Stock';
const BOOKINGS = 'Nakhla - Bookings';
const PARTS = AR.sectors.stock.line.split('، ');
const both = (en, ar) => ({ en, ar });
/** Sentences joined by one full stop each. */
const joined = (list) => list.map((t) => t.replace(/\.$/, '')).join('. ');

export const firstScreenFixture = () => ({
  headline: both('See complete business systems built for the work you do.',
    AR.footer.tagline),
  lead: both(`${STOCK} brings every side of a shop's stock into view. `
    + `${BOOKINGS} holds the diary of a clinic in one place.`,
  AR.footer.tagline),
  actions: [{ product: STOCK,
    label: both(`Book a ${STOCK} demo`, 'طلب عرض توضيحي') },
  { product: BOOKINGS,
    label: both(`Start ${BOOKINGS}`, `ابدأ ${BOOKINGS}`) }],
  products: [STOCK, BOOKINGS],
  liveMark: both('Live', 'متاح'),
  demoLabel: both('Example: demo with fictional data', 'عرض توضيحي'),
  menu: [both('Home', 'الصفحة الرئيسية'),
    both('Products', AR.footer.product),
    both('Bookings', AR.sectors.bookings.name),
    both('About', AR.footer.about), both('Contact', AR.footer.contact)],
});

const EN = {
  lead: 'Nakhla - Stock keeps the items, orders, invoices and counts of a '
    + 'shop in one system for UAE shops, with separate views for the owner, '
    + 'for the person at the counter and for the person who keeps the '
    + 'store room. Each of them sees only their own screens.',
  sections: [
    ['The shelf at a glance', 'The stock home shows the items on hand, '
      + 'what is running low, orders waiting for a supplier and the things '
      + 'that need attention, such as a late delivery or a count that does '
      + 'not agree. The team opens each one from the same screen where the '
      + 'day starts.'],
    ['Orders, followed to the end', 'A person at the counter asks for an '
      + 'item by name, then follows the order on the orders screen. Each '
      + 'order shows its number, the supplier, the date it was sent, its '
      + 'status and what is still to come, so questions have one place to '
      + 'go.'],
    ['A store room, in order', 'The store keeper sees every shelf, what '
      + 'was last counted and by whom. Counts that are due or overdue are '
      + 'marked. A request to add or retire an item starts from the same '
      + 'screen and reaches the owner of the shop.'],
    ['Invoices beside the goods', 'The invoices screen lists what came in, '
      + 'from whom and on which date. A delivery is checked against its '
      + 'order there. Each invoice stays with the goods it paid for, so the '
      + 'month can be read without a search.'],
  ],
};

const md = (h1, lead, sections) => [`# ${h1}`, lead,
  ...sections.map(([h, p]) => `## ${h}\n\n${p}`)].join('\n\n');

const stockPage = (base) => ({ ...base,
  english: md('One system for the stock of a shop', EN.lead, EN.sections),
  arabic: md(AR.sectors.stock.name, arOwn(6),
    PARTS.slice(0, 4).map((h, i) => [h, arOwn(7 + i)])),
  callsToAction: [{ label: both('Book a demo', 'طلب عرض توضيحي'),
    destination: '/contact?product=stock#form' }],
});

const BK = {
  lead: `${BOOKINGS} holds the visits, reminders, changes and staff days `
    + 'of a clinic in one place. A visit is booked once, and everyone who '
    + 'needs it reads the same line. A change of time is shown to the desk '
    + 'and to the person who will take the visit, on their own screen.',
  sections: [
    ['A diary of what is booked', 'The diary shows every visit by day, with '
      + 'its room and where it stands. You open a visit from the diary, '
      + 'read who booked it, and move it or keep it with a note saying why '
      + 'it changed before the day begins.'],
    ['Reminders before the day', 'The reminders screen shows each message '
      + 'prepared for the coming week, with its wording and the time it is '
      + 'due. The desk chooses which go out, and each one keeps its date '
      + 'beside the visit it belongs to on the same screen as the work '
      + 'itself.'],
  ],
};

// Arabic: the repository's own sentences, in an order no other page uses
const bookingsPage = (base) => ({ ...base,
  callsToAction: [{ label: both(`Start ${BOOKINGS}`, `ابدأ ${BOOKINGS}`),
    destination: CLIENT_APP }],
  english: md('A diary the whole clinic reads', BK.lead,
    BK.sections),
  arabic: md(AR.sectors.bookings.name, arOwn(11),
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
    'Nakhla Software, in Sharjah, makes complete business systems, '
    + 'each shaped for the work of one sector. Nakhla - Stock serves the '
    + 'shop, its counter and its store room. Nakhla - Bookings holds the '
    + 'diary of a clinic, its desk and the people who take the visits.', [
    ['What the company is', 'An all-in-one business solution, built sector '
      + 'by sector. Each system is shaped around the daily work of its '
      + 'sector, so the people who do that work find their own screens and '
      + 'their own words in it. The same company makes each system and '
      + 'looks after it in Sharjah.'],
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

const CLEAN = { '/stock': stockPage,
  '/bookings': bookingsPage, '/about': aboutPage,
  '/contact': contactPage };

/** The signed footer, exactly. */
export const FOOTER = [SOURCE.en.footer.made, SOURCE.en.footer.licence,
  SOURCE.en.footer.copyright];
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

/** A legal page carries the made client's text, as it stands. */
const legalPage = (heading) => {
  const en = LEGAL_TEXT[heading].en;
  const ar = LEGAL_TEXT[heading].ar;
  const titleAr = ar.split('\n')[0].replace(/^#+\s*/, '');
  return { heading, path: `/${heading.toLowerCase()}`,
    purpose: 'read the text', gloss: 'filed', evidence: [],
    callsToAction: [], english: en, arabic: ar,
    seo: { titleEn: heading, titleAr, descriptionEn: `${heading} of use`,
      descriptionAr: titleAr } };
};

const LEGAL = () => [legalPage('Privacy'), legalPage('Terms')];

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
const FAQ_AT = { [STOCK]: 0, [BOOKINGS]: 3 };

function withFaq(pages) {
  for (const [path, name] of [['/stock', STOCK],
    ['/bookings', BOOKINGS]]) {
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
      text: both('Nakhla Software, in Sharjah, makes each system '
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
  Object.assign(copy, homeKeys([STOCK, BOOKINGS]));
  copy.pages = copy.pages.map((p) => signed(CLEAN[p.path]?.(p) ?? p));
  withFaq(copy.pages);
  copy.pages.push(...LEGAL());
  return marketingCopyByLanguage(copy);
}

export { briefFixture };
