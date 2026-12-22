// A stand-in website-copy for the inner pages, free to build and clean
// under site-guard's word bans. Arabic strings are ones already in the
// repository (source.js, client lines): none is written here.
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';
import { briefFixture, copyFixture } from
  '../lib/site-build-fixture.mjs';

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

/** A paragraph of 40 to 60 words made of the repository's own Arabic. */
const arBlock = (i) => joined([LINE, AR.footer.tagline,
  ...(i ? [PARTS[i % PARTS.length]] : []), LINE, AR.footer.tagline])
  .split(/\s+/).slice(0, 56).join(' ');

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
  arabic: md(AR.sectors.insurance.name, arBlock(0),
    PARTS.slice(0, 4).map((h, i) => [h, arBlock(i + 1)])),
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
const MK_AR = ['وأنت تعتمد كل عمل قبل استخدامه', AR.footer.tagline, LINE];
const mkBlock = (i) => joined([0, 1, 2, 3, 4, 5].map((n) =>
  MK_AR[(n + i) % MK_AR.length])).split(/\s+/).slice(0, 52).join(' ');

const marketingPage = (base) => ({ ...base,
  english: md('Marketing you approve before it is used', MK.lead,
    MK.sections),
  arabic: md(AR.sectors.marketing.name, mkBlock(0),
    [[AR.footer.product, mkBlock(1)], [AR.footer.about, mkBlock(2)]]),
});

const CLEAN = { '/insurance-brokers': brokersPage,
  '/marketing': marketingPage };

/** The five-page fixture with the first screen and clean product pages. */
export function pagesCopyFixture() {
  const copy = copyFixture();
  copy.firstScreen = firstScreenFixture();
  copy.pages = copy.pages.map((p) => CLEAN[p.path]?.(p) ?? p);
  return copy;
}

export { briefFixture };
