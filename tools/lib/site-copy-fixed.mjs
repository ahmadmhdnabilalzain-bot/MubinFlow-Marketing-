// What code itself puts into the copy, for a first version and for a
// returned one: the client's filed footer and product lines word for
// word, the home actions in the first screen's own words, the privacy
// subject as the legal text quotes it, a claims row for each feature,
// one tanwin form and the two language names on the switch.
import { actionsOn, isClientApp } from './site-cta.mjs';
import { footerOf, lineOf } from './site-filed.mjs';
import { quotedPrivacy } from './site-legal-subjects.mjs';
import { withClaims } from './site-claims.mjs';
import { LEGAL } from './site-facts.mjs';
import { chosenOf } from './scope-languages.mjs';

export const SWITCH = { ar: 'العربية', en: 'English' };

/** The home page's buttons read as the first screen's, word for word:
 * each takes its own product's, for the two lists are in different
 * orders. */
export function homeActions(f, pages, screen) {
  if (!screen) return pages;
  const own = actionsOn('home', f).map((p) => screen.actions
    .find((a) => a.product === p.name));
  return pages.map((p) => (p.path !== '/' ? p : { ...p,
    callsToAction: p.callsToAction.map((c, i) => (own[i]
      ? { ...c, label: own[i].label } : c)) }));
}

const isApp = (c) => isClientApp(c.destination);
/** A product's button reads the same on every page that has it, and the
 * contact page carries the app's button beside the form's. */
function oneLabel(pages) {
  const home = pages.find((p) => p.path === '/')?.callsToAction ?? [];
  const same = (c) => (isApp(c) || /\?product=/.test(c.destination))
    && home.find((h) => h.destination === c.destination);
  const app = home.find(isApp);
  return pages.map((p) => {
    const acts = p.callsToAction.map((c) => (same(c)
      ? { ...c, label: same(c).label } : c));
    return { ...p, callsToAction: app && p.path === '/contact'
      && !acts.some(isApp) ? [...acts, app] : acts };
  });
}

const under = (text, lines) => `${text.split(/^-{3,}$/m)[0].trimEnd()}`
  + `\n\n---\n${lines.join('\n')}`;

const withFooter = (text, foot) => Object.fromEntries(
  Object.entries(text).map(([code, t]) =>
    [code, { ...t, body: under(t.body, foot[code]) }]));

function filedFooter(f, pages) {
  const foot = footerOf(f);
  if (!foot) return pages;
  return pages.map((p) => (p.path !== '/' ? p : { ...p,
    text: withFooter(p.text, foot) }));
}

const filedLine = (f, p) => {
  const filed = lineOf(f, p.product);
  return filed ? chosenOf(f, filed) : p.line;
};

const filedLines = (f, home) => home && { home: { ...home,
  products: home.products.map((p) =>
    ({ ...p, line: filedLine(f, p) })) } };

function legalSubject(f, form) {
  const said = quotedPrivacy(f);
  return form && { contactForm: { ...form,
    privacy: chosenOf(f, { ...form.privacy, ...said }) } };
}

/** The fathatan is written before its alif, one way everywhere; a legal
 * page is the client's own and is left alone. */
function oneTanwin(value) {
  if (typeof value === 'string') {
    return value.replaceAll('\u0627\u064B', '\u064B\u0627');
  }
  if (Array.isArray(value)) return value.map(oneTanwin);
  if (!value || typeof value !== 'object') return value;
  if (LEGAL.test(value.heading) && value.path) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) =>
    [k, k === 'legalChanges' ? v : oneTanwin(v)]));
}

export function withFixed(f, body) {
  const pages = filedFooter(f, oneLabel(homeActions(f, body.pages,
    body.firstScreen)));
  return oneTanwin(withClaims(f, { ...body, pages,
    ...filedLines(f, body.home), ...legalSubject(f, body.contactForm),
    languageSwitch: chosenOf(f, SWITCH) }));
}
