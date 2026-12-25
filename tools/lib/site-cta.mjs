// The calls to action of each written page (W-SITE-DOCS): the signed
// action of each product, never one button for all. Pure.
import { slugOf } from './site-facts.mjs';
import { productOf } from './site-rows.mjs';
import { GIVEN } from './host-settings.mjs';
import { byCode } from './scope-languages.mjs';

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

/** The writer's key of the button at `i`. */
export const ctaKey = (i) => (i ? `ctaLabel${i + 1}` : 'ctaLabel');

/** The products whose actions the page carries, in button order: the
 * home page carries every one (5bi). */
export function actionsOn(name, f) {
  if (isHome(name)) return list(f.products).filter((p) => p.kind)
    .sort((a, b) => (a.kind === 'app') - (b.kind === 'app'));
  const own = productOf(name, f);
  return own?.kind ? [own] : [];
}

/** What the writer is told of the page's buttons. */
export function ctaRule(name, f) {
  const [one, ...more] = actionsOn(name, f);
  if (!one) return '';
  return `\n\`ctaLabel\` is the button "${one.label}" for ${one.name}.`
    + more.map((p, i) => ` Also answer "${ctaKey(i + 1)}", the button "${
      p.label}" for ${p.name}.`).join('');
}

export function ctaFaults(name, f, a) {
  return actionsOn(name, f).flatMap((p, i) => {
    const said = String(a[ctaKey(i)] ?? '').trim().toLowerCase();
    return said.startsWith(starts(p.label)) ? [] : [{ field: ctaKey(i),
      fault: `must be the "${p.label}" action of ${p.name}` }];
  });
}

export const secondAr = (name, f) => actionsOn(name, f).slice(1)
  .map((p, i) => ` Also answer "${ctaKey(i + 1)}Ar" for the button of ${
    p.name}.`).join('');

/** A plain page's button: the named WhatsApp number when that is the
 * action the client asked for, else the enquiry form. */
const plainAt = (f) => (f.enquiryWhatsapp
  && /whats\s*app|واتس/i.test(f.action ?? '')
  ? `https://wa.me/${f.enquiryWhatsapp}` : enquiryAt(f));

export function callsOf(name, f, en, ar) {
  const t = (v) => String(v).trim();
  const acts = actionsOn(name, f);
  const label = (i) => byCode(f, t(en?.[ctaKey(i)]),
    t(ar?.[`${ctaKey(i)}Ar`]));
  const first = { label: label(0),
    destination: acts[0] ? destinationOf(acts[0], f.host)
      : /^contact/i.test(name) ? '/contact#form' : plainAt(f) };
  return [first, ...acts.slice(1).map((p, i) => ({ label: label(i + 1),
    destination: destinationOf(p, f.host) }))];
}
