// The one source rule of the website documents (W-SITE-DOCS): the latest
// signed client brief with its amendments, then the picked concept, then
// the intake for what neither says. A later amendment that contradicts
// the signed brief is a conflict: refused with both texts. Pure.
const list = (v) => (Array.isArray(v) ? v : []);
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const shortOf = (name) => name.split(' - ').at(-1);

/** The last amendment number the brief says it includes. */
function covered(brief) {
  const text = JSON.stringify(brief ?? {});
  const runs = [...text.matchAll(/Amendments? ((?:\d+(?:, | to )?)+)/g)];
  return Math.max(0, ...runs.flatMap((m) => m[1].match(/\d+/g))
    .map(Number));
}

const changesOf = (amendments, kind) => list(amendments)
  .flatMap((a, at) => list(a.changes).filter((c) => c.kind === kind)
    .map((c) => ({ ...c, at, said: a.said })));

/** "Pages: A, B (with a C section), D" of the brief's snapshot. */
export function briefPages(brief) {
  const said = /Pages:\s*([^;.]+)/.exec(brief?.snapshot?.business ?? '');
  return !said ? [] : said[1].split(/,(?![^(]*\))| and (?![^(]*\))/)
    .map((p) => ({ name: p.replace(/\(.*?\)/g, '').trim(),
      sections: [...p.matchAll(/with an? (.+?) section/g)]
        .map((m) => m[1]) })).filter((p) => p.name);
}

/** Later page or product changes that contradict the signed brief. */
function conflictsOf(brief, amendments, pages, live) {
  const from = covered(brief);
  if (pages.length === 0 || from === 0) return [];
  const has = (n) => [...pages.map((p) => p.name), ...live]
    .some((x) => x.toLowerCase() === String(n).toLowerCase());
  return ['page', 'product'].flatMap((k) => changesOf(amendments, k))
    .filter((c) => c.at >= from && ((c.action === 'add' && !has(c.name))
      || (c.action === 'remove' && has(c.name))))
    .map((c) => `site-conflict: the signed brief lists "${
      brief.snapshot.business.match(/Pages:[^;.]+/)?.[0]}"; a later `
      + `amendment says "${c.said}" (${c.action} ${c.name}); sign the `
      + 'brief again with one of them');
}

/** The text of a section an amendment added: "X (a section of Y): t". */
function sectionText(amendments, section) {
  const re = new RegExp(`^${esc(section)} \\(a section of [^)]+\\):\\s*`);
  return changesOf(amendments, 'page').map((c) => c.name)
    .findLast((n) => re.test(n))?.replace(re, '')
    .split(/(?<=\.)\s+It states /)[0] ?? '';
}

const kindOf = (text) => (/client app/i.test(text) ? 'app'
  : /contact/i.test(text) ? 'contact' : null);

/** The quoted label a deliverable gives this product's action. */
function labelOf(deliverables, short, kind) {
  const re = kind === 'app' ? /"(Start[^"]*)"/ : /"(Book[^"]*)"/;
  const hit = deliverables.filter((d) => d.includes(short))
    .map((d) => re.exec(d)?.[1]).find(Boolean)
    ?? deliverables.map((d) => re.exec(d)?.[1]).find(Boolean);
  return hit ?? (kind === 'app' ? 'Start' : 'Request a demo');
}

/** The action an amendment states for a product by name ("Actions: <name>"),
 * the latest; null when none does. It stands before the older lists, which
 * cannot name a product added after them. */
function amendedAction(order, name) {
  const to = changesOf(order?.amendments, 'service')
    .findLast((c) => c.name === `Actions: ${name}` && c.to)?.to;
  const label = /^(Book|Start)[^,;.]*/.exec(to ?? '')?.[0].trim();
  if (!label) return null;
  const kind = /client app/i.test(to) ? 'app'
    : /site form|contact/i.test(to) ? 'contact' : null;
  return kind ? { kind, label } : null;
}

/** Each live product with its own action and what it covers. */
export function productsOf(brief, live, deliverables, order) {
  const rules = [...list(brief?.constraintsAndPermits?.claimsRestrictions),
    ...list(brief?.offerAndSalesProcess?.heroStock)
      .map((s) => `${s.product}: ${s.source}`)];
  return live.map((name) => {
    const short = shortOf(name);
    const mine = rules.filter((r) => r.includes(short) && live
      .every((o) => o === name || !r.includes(shortOf(o))));
    const kind = mine.map(kindOf).find(Boolean) ?? null;
    const about = new RegExp(`${esc(name)} \\(([^)]*)\\)`)
      .exec(brief?.snapshot?.business ?? '')?.[1].split(/;\s*/)
      .find((s) => /^covers/i.test(s)) ?? '';
    const said = amendedAction(order, name);
    return { name, short, kind, about,
      label: kind ? labelOf(deliverables, short, kind) : '', ...said };
  });
}

/** The footer exactly as the intake's deliverable quotes it. */
function footerOf(deliverables) {
  const d = deliverables.find((x) => /^Footer:/i.test(x)) ?? '';
  return { lines: [...d.matchAll(/"([^"]+)"/g)].map((m) => m[1]),
    note: d.split('"').at(-1).replace(/^[.,\s]+/, '') };
}

/** A promise of our approval service is Marketing's alone, never a
 * need every product answers: it is kept apart, the rest is whole. */
export function needSentences(text) {
  const parts = String(text ?? '').split(/;\s*/).filter(Boolean)
    .map((s) => `${s[0].toUpperCase()}${s.slice(1).replace(/\.$/, '')}.`);
  return { need: parts.filter((s) => !/client approves/i.test(s)).join(' '),
    approval: parts.find((s) => /client approves/i.test(s)) ?? '' };
}

/** What MubinFlow is: the latest "What ... is" amendment, else the
 * brief's own words. */
const brandOf = (brief, amendments) => (changesOf(amendments, 'service')
  .findLast((c) => /^What .* is\b/.test(c.name))?.to
  ?? brief?.sectorWords ?? '');

/** Who approves, and our own open rules, as the brief states them. */
const peopleOf = (brief) => ({
  approver: brief?.people?.approver?.notKnown ?? '',
  legalRule: list(brief?.constraintsAndPermits?.claimsRestrictions)
    .find((r) => /^Privacy and Terms/i.test(r)) ?? '',
  screensFor: list(brief?.brandAndAssets?.inventoryResultPerAsset)
    // one the brief found missing gives its product no screen
    .filter((a) => a.result !== 'missing')
    .map((a) => a.asset).filter((a) => /screenshot/i.test(a)) });

export function sourceOf({ brief, order, live, deliverables }) {
  const amendments = order.amendments;
  const named = briefPages(brief);
  const pages = named.map((p) => p.name);
  const sections = Object.fromEntries(named.filter((p) => p.sections.length)
    .map((p) => [p.name, p.sections.map((s) => ({ name: s,
      text: sectionText(amendments, s) }))]));
  return { pages, sections, footer: footerOf(deliverables),
    ...peopleOf(brief),
    products: productsOf(brief, live, deliverables, order),
    conflicts: conflictsOf(brief, amendments, named, live),
    brand: brandOf(brief, amendments),
    drivers: list(brief?.snapshot?.revenueDrivers),
    second: brief?.customers?.secondSegment ?? '',
    bans: list(brief?.brandAndAssets?.forbiddenClaims)
      .map((b) => b.replace(/\bheadline\b/gi, 'lead')) };
}
