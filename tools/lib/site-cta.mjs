// The calls to action of each written page (W-SITE-DOCS): the signed
// action of each product, never one button for all. Pure.
import { slugOf } from './site-facts.mjs';
import { productOf } from './site-rows.mjs';
import { GIVEN } from './host-settings.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const CLIENT_APP = 'client-app: address not yet given';
/** The client's app as a destination, its address given or not: the
 * address itself lives on the host, never in a document. */
export const isClientApp = (d) => /^client-app\b/.test(String(d).trim());
const isHome = (p) => p.toLowerCase() === 'home';
const starts = (label) => label.split(' ')[0].toLowerCase();

/** The setting's name is the builder's, in the brief's hand-off: a
 * client document names no tool. */
const appAt = (host) => (host?.app ? `client-app: ${GIVEN}` : CLIENT_APP);

export const destinationOf = (p, host) => (p.kind === 'app' ? appAt(host)
  : `/contact?product=${slugOf(p.short).slice(1)}#form`);

/** Where a plain enquiry button goes: the contact page, or the form
 * itself on a site whose brief has no contact page. */
export const enquiryAt = (f) => (list(f.pages)
  .some((n) => /^contact/i.test(n)) ? '/contact' : '#form');

/** The products whose actions the page carries, in button order. */
export function actionsOn(name, f) {
  if (isHome(name)) return list(f.products).filter((p) => p.kind)
    .sort((a, b) => (a.kind === 'app') - (b.kind === 'app')).slice(0, 2);
  const own = productOf(name, f);
  return own?.kind ? [own] : [];
}

/** What the writer is told of the page's buttons. */
export function ctaRule(name, f) {
  const [one, two] = actionsOn(name, f);
  if (!one) return '';
  return `\n\`ctaLabel\` is the button "${one.label}" for ${one.name}.`
    + (two ? ` Also answer "ctaLabel2", the button "${two.label}" for `
      + `${two.name}.` : '');
}

export function ctaFaults(name, f, a, keys = ['ctaLabel', 'ctaLabel2']) {
  return actionsOn(name, f).flatMap((p, i) => {
    const said = String(a[keys[i]] ?? '').trim().toLowerCase();
    return said.startsWith(starts(p.label)) ? [] : [{ field: keys[i],
      fault: `must be the "${p.label}" action of ${p.name}` }];
  });
}

export const secondAr = (name, f) => (actionsOn(name, f).length > 1
  ? ' Also answer "ctaLabel2Ar" for the second button.' : '');

export function callsOf(name, f, en, ar) {
  const t = (v) => String(v).trim();
  const acts = actionsOn(name, f);
  const first = { label: { en: t(en.ctaLabel), ar: t(ar.ctaLabelAr) },
    destination: acts[0] ? destinationOf(acts[0], f.host)
      : /^contact/i.test(name) ? '/contact#form' : enquiryAt(f) };
  return acts[1] ? [first, { label: { en: t(en.ctaLabel2),
    ar: t(ar.ctaLabel2Ar) }, destination: destinationOf(acts[1], f.host) }]
    : [first];
}
