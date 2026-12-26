// The free guard of the website documents (W-SITE-DOCS): all the signed
// brief names must be in the document, or the make is refused before any
// review is paid. It reads the signed documents, never what was built.
import fs from 'node:fs';
import { intakeFile } from './need-sources.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { briefPages, shortOf, productsOf } from './site-source.mjs';
import { factsOf, versionsOf } from './site-facts.mjs';
import { AMENDMENT, clientWords } from './site-client-words.mjs';
import { copyDocFaults } from './site-page-checks.mjs';
import { planFaults } from './site-plan-checks.mjs';
import { eventNames } from './site-plan-rules.mjs';
import { sheetFaults } from './site-sheet-checks.mjs';
import { smartLeads } from './site-sheet-lines.mjs';
import { screenFaults, turnFaults } from './site-screen-checks.mjs';
import { conceptOf } from './website-makers.mjs';
import { legalOf } from './site-legal.mjs';
import { privacyFaults } from './site-privacy.mjs';
import { screensItem } from './site-proof.mjs';
import { formFaults } from './site-contact-form.mjs';
import { legalChangeFaults } from './site-legal-offer.mjs';
import { slug } from './site-build/pages/slug.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const flat = (t) => String(t).toLowerCase().replace(/\s+/g, ' ');
const words = (t) => new Set(flat(t).match(/[a-z]{4,}/g) ?? []);

/** What the signed documents name. */
export function expectedOf(order) {
  const rec = list(order.records).findLast((r) => r.artifact
    === 'client-brief' && r.files?.[0] && fs.existsSync(r.files[0]));
  const brief = rec ? JSON.parse(fs.readFileSync(rec.files[0], 'utf8')).body
    : {};
  const footer = list(intakeFile(order)?.deliverables?.list)
    .find((d) => /^Footer:/i.test(d)) ?? '';
  const named = briefPages(brief);
  const live = list(suiteRecordOf(order)?.live);
  const said = list(intakeFile(order)?.deliverables?.list);
  return { pages: named.map((p) => p.name),
    apps: productsOf(brief, live, said, order)
      .filter((p) => p.kind === 'app').map((p) => p.name),
    sections: named.flatMap((p) => p.sections.map((s) =>
      ({ page: p.name, section: s }))),
    footer: [...footer.matchAll(/"([^"]+)"/g)].map((m) => m[1]),
    bans: list(brief.brandAndAssets?.forbiddenClaims),
    products: live,
    ownSite: order.ownSite === true,
    goals: list(brief.snapshot?.revenueDrivers) };
}

const missing = (kind, items, text) => items.filter((x) => !flat(text)
  .includes(flat(x))).map((x) => `site-guard: ${kind} "${x}" of the signed `
  + 'brief is not in the document');

/** Every string, to find text cut off. */
const strings = (v) => (typeof v === 'string' ? [v]
  : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

const cuts = (body) => strings(body).filter((s) => /…\s*$/.test(s))
  .map((s) => `site-guard: text is cut: "...${s.slice(-60)}"`);

/** A ban is held when a row keeps most of its words. */
const held = (ban, rows) => {
  const own = (t) => flat(clientWords(t).replace(/\bheadline\b/gi, 'lead'))
    .replace(/[.\s]+$/, '');
  // a ban that fits a row stands there whole: no word put before it
  if (ban.length <= 200) return rows.some((r) => own(r) === own(ban));
  const want = [...words(ban.replace(/\bheadline\b/gi, 'lead'))];
  return rows.some((r) => {
    const has = words(r);
    return want.filter((w) => has.has(w)).length >= want.length * 0.6;
  });
};

/** A page may name a product's screens only when proof covers them. */
const unproved = (body, products) => {
  const named = list(body.pages).flatMap((p) => list(p.screens)).join('\n');
  const proof = JSON.stringify(body.audienceAndProof?.proof ?? []);
  return products.filter((n) => named.includes(`${n} (`)
    && !proof.includes(screensItem(n)))
    .map((n) => `site-guard: the screens of ${n} have no proof row`);
};

/** 5bi: on our own site every live product has a page of its own. */
const ownPageFaults = (e, pages) => (e.ownSite ? e.products : [])
  .filter((n) => !pages.some((p) => slug(p) === slug(n)))
  .map((n) => `site-guard: no page for the product ${n}`);

function briefFaults(body, e) {
  const names = list(body.pages).map((p) => p.name);
  const about = (s) => list(body.pages).find((p) => p.name === s.page);
  return [...missing('page', e.pages, names.join(' | ')),
    ...ownPageFaults(e, names),
    ...unproved(body, e.products),
    ...e.sections.filter((s) => !flat(JSON.stringify(about(s) ?? ''))
      .includes(flat(s.section))).map((s) => `site-guard: section "${
      s.section}" of ${s.page} is not in the document`),
    ...missing('footer line', e.footer, body.limits?.tech ?? ''),
    ...e.bans.filter((b) => !held(b, list(body.limits?.outOfScope)))
      .map((b) => `site-guard: ban "${b}" of the signed brief is not in `
        + 'the document'),
    ...missing('product', e.products, JSON.stringify(body)),
    ...e.goals.filter((g) => !/request|enquir|demo|lead|contact/i.test(g))
      .filter((g) => !list(body.goals).some((x) => !x.primary
        && flat(x.goal).includes(flat(g))))
      .map((g) => `site-guard: goal "${g}" is not a second goal`),
    ...list(body.pages).filter((p) => !/[.!?]$/.test(p.purpose ?? ''))
      .map((p) => `site-guard: the purpose of ${p.name} is cut`)];
}

const copyPagesFaults = (body, e, skip) => {
  const shown = list(body.pages).map((p) => p.path);
  const want = e.pages.filter((p) => !skip.includes(p));
  const home = list(body.pages).find((p) => p.path === '/');
  return [...want.filter((p) => !shown.includes(p === 'Home' ? '/'
    : `/${p.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`))
    .map((p) => `site-guard: page "${p}" of the signed brief has no copy`),
  ...ownPageFaults(e, shown.map((p) => p.slice(1))),
  ...missing('footer line', e.footer, home?.text?.en?.body ?? ''),
  ...missing('product', e.products, JSON.stringify(body)),
  ...e.products.filter((n) => !list(home?.callsToAction).some((c) =>
    flat(c.destination).includes(flat(shortOf(n)).replace(/ /g, '-'))
    || /client-app/.test(c.destination)))
    .map((n) => `site-guard: home has no action for ${n}`)];
};

/** A product started in the client app is counted by its own event. */
const startsFaults = (body, e) => (list(body.events?.list).some((x) =>
  /_start_clicked$/.test(x.event)) ? [] : e.apps
  .map((n) => `site-guard: the start of ${n} has no event`));

/** Rows the signed brief fixes: compared exactly, never "any mention". */
function rowFaults(body, f) {
  const about = (n) => list(body.pages).find((p) => p.name === n);
  const tech = String(body.limits?.tech ?? '').split('\n');
  return [...Object.entries(f.sections ?? {}).flatMap(([n, ss]) => ss
    .map((s) => clientWords(`${s.name} (an aim, never a claim of fact)${
      s.text ? `: ${s.text}` : ''}`))
    .filter((row) => !list(about(n)?.sections).includes(row))
    .map(() => `site-guard: the Vision or named section of ${n} is not as `
      + 'signed')),
  ...list(f.footer?.lines).filter((l) => !tech.includes(l))
    .map((l) => `site-guard: footer line "${l}" is not on its own line`),
  ...list(body.pages).filter((p) => !/^(privacy|terms)/i.test(p.name)
    && p.priority !== 'must')
    .map((p) => `site-guard: ${p.name} has priority ${p.priority}`)];
}

const eventFaults = (body, f) => {
  const got = list(body.events?.list).map((x) => x.event);
  return got.join() === eventNames(f).join() ? []
    : [`site-guard: the event list is ${got.join(', ')}; the signed actions `
      + `need ${eventNames(f).join(', ')}`];
};

/** What the signed documents fix, row by row. */
function signedFaults(order, artifact, body, document) {
  if (artifact === 'arabic-brand-sheet') {
    return sheetFaults(body, { smartLeads: smartLeads(factsOf(order)) });
  }
  const f = factsOf(order);
  if (artifact === 'website-copy') {
    return [...copyDocFaults(f, body),
      ...screenFaults(f, conceptOf(order), body), ...turnFaults(f, body),
      ...formFaults(f, body), ...legalChangeFaults(f, body)];
  }
  return artifact === 'website-brief' ? rowFaults(body, f)
    : [...eventFaults(body, f), ...planFaults(document, f)];
}

const OF = {
  'website-brief': briefFaults,
  'measurement-plan': (body, e) => [...missing('page', e.pages,
    body.events?.expected ?? ''), ...missing('product', e.products,
    JSON.stringify(body)), ...e.products.filter(() => e.goals.length > 1)
    .length && !/client app/i.test(JSON.stringify(body.kpiMap))
    ? ['site-guard: the client app start is not measured'] : [],
  ...startsFaults(body, e)],
  'arabic-brand-sheet': (body, e) => missing('product', e.products,
    JSON.stringify(body.namesAndTerms ?? [])),
};

/** A version older or other than the signed one it claims to be from. */
const staleFaults = (order, document) => {
  const now = versionsOf(order);
  return list(document.envelope?.builtFrom).filter((b) => now[b.artifact]
    && b.version !== now[b.artifact]).map((b) => `site-guard: built from ${
    b.artifact} v${b.version}; the signed one is v${now[b.artifact]}`);
};

/** Why `document` leaves out what the signed brief names; [] when not.
 * `skip`: legal pages the order holds no text for. */
export function guardFaults(order, artifact, document, skip = []) {
  const e = expectedOf(order);
  if (e.pages.length === 0) return cuts(document.body);
  const refs = AMENDMENT.test(strings(document.body).join('\n'))
    ? ['site-guard: an amendment number is left in the document'] : [];
  const own = artifact === 'website-copy'
    ? copyPagesFaults(document.body, e, skip) : OF[artifact](document.body, e);
  const privacy = artifact === 'measurement-plan'
    ? privacyFaults(document.body, legalOf(order)) : [];
  return [...own, ...refs,
    ...signedFaults(order, artifact, document.body, document),
    ...privacy, ...staleFaults(order, document),
    ...cuts(document.body)];
}
