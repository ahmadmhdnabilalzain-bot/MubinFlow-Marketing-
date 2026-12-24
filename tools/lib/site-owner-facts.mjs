// What the built mubinflow.ae pages must hold by the owner's word
// (LEDGER 4xg form inbox, 4xh Start button, 4xi social accounts, 4xk
// Insurance Brokers page; 5bi the Projects page and the three products).
// `pages`: [{ file, html }] of a built site.
import { slug } from './site-build/pages/slug.mjs';

const hrefs = (html) => [...html.matchAll(/href="([^"]*)"/g)]
  .map((m) => m[1]);
const SOCIAL = new RegExp('^https?://(www\\.)?(instagram|linkedin|tiktok|'
  + 'youtube|facebook)\\.com/');
const CLAIM = new RegExp('compliant|compliance with|certified|'
  + 'regulator[- ]approved|متوافق مع|معتمد من', 'i');
const BROKERS = /(^|\/)insurance-brokers\.html$/;

/** 4xg: the inbox is a host setting; it never ships in a page. */
export const inboxFaults = (pages, inbox) => pages
  .filter((p) => (inbox && p.html.includes(inbox))
    || hrefs(p.html).some((h) => h.startsWith('mailto:')))
  .map((p) => `${p.file}: the form inbox or a mailto link is on the page`);

/** 4xh: Start opens the client app at the SITE_APP_URL setting. */
export function startFaults(pages, appUrl) {
  const some = pages.some((p) => hrefs(p.html).includes(appUrl));
  return some ? [] : [`no Start button opens ${appUrl}`];
}

/** 4xi: only the owner's confirmed accounts, and the footer has them. */
export function socialFaults(pages, confirmed) {
  return pages.flatMap((p) => {
    const found = hrefs(p.html).filter((h) => SOCIAL.test(h));
    const other = found.filter((h) => !confirmed.includes(h))
      .map((h) => `${p.file}: ${h} is not a confirmed account`);
    // a redirect or a not-found page has no footer to link them from
    const none = found.length === 0 && p.html.includes('<footer')
      ? [`${p.file}: the footer links no social account`] : [];
    return [...other, ...none];
  });
}

/** The page's own content: the menu and footer always link contact. */
const mainOf = (html) => /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1]
  ?? '';

/** 4xk: the brokers page claims no compliance and asks for a
 * walkthrough through the site form. */
export function brokerFaults(pages) {
  const own = pages.filter((p) => BROKERS.test(p.file));
  if (own.length === 0) return ['no Insurance Brokers page was built'];
  return own.flatMap((p) => [
    ...(CLAIM.test(p.html) ? [`${p.file}: claims compliance`] : []),
    ...(hrefs(mainOf(p.html)).some((h) => h.includes('contact')) ? []
      : [`${p.file}: no walkthrough request through the site form`]),
  ]);
}

const PROJECTS = /(^|\/)projects\.html$/;
const PRICE = /\bAED\s?\d|\d\s?AED\b|د\.إ\s?\d|\d\s?د\.إ/i;
const COMING = /coming soon|قريباً|قريبا\b/i;

/** 5bi: the Projects page is booked by the site form with Projects
 * chosen; no compliance claim, no price, nothing coming. */
export function projectFaults(pages) {
  const own = pages.filter((p) => PROJECTS.test(p.file));
  if (own.length === 0) return ['no Projects page was built'];
  return own.flatMap((p) => [
    ...(CLAIM.test(p.html) ? [`${p.file}: claims compliance`] : []),
    ...(PRICE.test(p.html) ? [`${p.file}: shows a price`] : []),
    ...(COMING.test(p.html) ? [`${p.file}: marks something coming`] : []),
    ...(hrefs(mainOf(p.html)).some((h) =>
      /contact[^#]*\?product=projects(&|#|$)/.test(h)) ? []
      : [`${p.file}: Book a walkthrough does not choose Projects`]),
  ]);
}

/** 5bi: the English Projects page's button reads "Book a walkthrough". */
export const walkthroughFaults = (pages) => pages
  .filter((p) => PROJECTS.test(p.file) && !/(^|\/)ar\//.test(p.file)
    && !mainOf(p.html).includes('Book a walkthrough'))
  .map((p) => `${p.file}: the button is not "Book a walkthrough"`);

const MENU = /<nav[^>]*id="site-menu"[^>]*>([\s\S]*?)<\/nav>/;
const LIST = /<select[^>]*name="product"[^>]*>([\s\S]*?)<\/select>/;
const GROUPED = />\s*(Products|المنتجات)\s*</;

/** A menu leaves no product out: a "Products" entry, or each by name. */
const menuFaults = (p, live) => {
  const menu = MENU.exec(p.html)?.[1];
  if (menu === undefined || GROUPED.test(menu)) return [];
  return live.filter((name) => !menu.includes(`/${slug(name)}`))
    .map((name) => `${p.file}: the menu leaves out ${name}`);
};

/** 5bi: every live product has its page, stands in every menu and is a
 * choice of the contact form. `live`: the order's suite names. */
export function productSetFaults(pages, live) {
  const page = (name) => pages.some((p) => p.file.split('/').at(-1)
    === `${slug(name)}.html`);
  const forms = pages.filter((p) => LIST.test(p.html));
  return [...live.filter((n) => !page(n))
    .map((n) => `no page was built for ${n}`),
  ...pages.flatMap((p) => menuFaults(p, live)),
  ...(forms.length ? [] : ['no contact form lists the products']),
  ...forms.flatMap((p) => live.filter((n) => !LIST.exec(p.html)[1]
    .includes(`value="${slug(n)}"`))
    .map((n) => `${p.file}: the form list leaves out ${n}`))];
}
