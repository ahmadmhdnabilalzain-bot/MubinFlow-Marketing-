// What built pages must hold (LEDGER 4xg form inbox, 4xh Start button,
// 4xi social accounts, 4xk and 5bi each product's page, menu and form).
// Every product fact comes from the order.
// `pages`: [{ file, html }] of a built site.
import { esc } from './site-build/html.mjs';
import { slug } from './site-build/pages/slug.mjs';

const hrefs = (html) => [...html.matchAll(/href="([^"]*)"/g)]
  .map((m) => m[1]);
const SOCIAL = new RegExp('^https?://(www\\.)?(instagram|linkedin|tiktok|'
  + 'youtube|facebook)\\.com/');
const CLAIM = new RegExp('compliant|compliance with|certified|'
  + 'regulator[- ]approved|متوافق مع|معتمد من', 'i');
const PRICE = /\bAED\s?\d|\d\s?AED\b|د\.إ\s?\d|\d\s?د\.إ/i;
const COMING = /coming soon|قريباً|قريبا\b/i;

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

/** A contact product's button opens the form with that product chosen,
 * an app's or contact's button reads its own label (in English). */
function actionFaults(p, { name, kind, label }) {
  const main = mainOf(p.html);
  const chosen = new RegExp(`contact[^#]*\\?product=${slug(name)}(&|#|$)`);
  return [
    ...(kind === 'contact' && !hrefs(main).some((h) => chosen.test(h))
      ? [`${p.file}: the button does not choose ${name}`] : []),
    ...(label && !/(^|\/)ar\//.test(p.file)
      && !main.includes(esc(label))
      ? [`${p.file}: the button is not "${label}"`] : [])];
}

/** 4xk, 5bi: each product's own page: no compliance claim, nothing
 * coming, no price where the signed brief keeps prices off, and its own
 * action. `products`: [{ name, kind, label }]. */
export function productPageFaults(pages, products, { noPrice } = {}) {
  return products.flatMap((product) => pages.filter((p) => p.file
    .split('/').at(-1) === `${slug(product.name)}.html`).flatMap((p) => [
    ...(CLAIM.test(p.html) ? [`${p.file}: claims compliance`] : []),
    ...(noPrice && PRICE.test(p.html) ? [`${p.file}: shows a price`] : []),
    ...(COMING.test(p.html) ? [`${p.file}: marks something coming`] : []),
    ...actionFaults(p, product)]));
}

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
