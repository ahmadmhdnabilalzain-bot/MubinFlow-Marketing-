// What website-copy carries for its signer, filled by code (W-SITE-DOCS):
// the general outlook of the order's filed research with no company named
// (4yj, 4yk), the case for attention from the signed concept, and the
// records of this version. Nothing is claimed that was not done.
const OUTLOOK_RULE = 'the owner\'s rule (4yj, 4yk) holds the biggest '
  + 'companies to a general outlook only, never named, never followed';

/** A name, or it without its web ending or its maker's first word. */
const forms = (name) => {
  const bare = String(name).replace(/\.[a-z]{2,6}$/i, '');
  const words = bare.split(/\s+/);
  return [bare, ...(words.length > 2 ? [words.slice(1).join(' ')] : [])];
};

function outlookOf(rv) {
  if (!rv.rivals.length) {
    return `Not applicable: no research is filed, and ${OUTLOOK_RULE}.`;
  }
  const names = [...rv.rivals, ...rv.craft ?? []]
    .flatMap((r) => forms(r.name)).map((n) => n.toLowerCase());
  const said = String(rv.outlook ?? '');
  const clean = said && !names.some((n) => said.toLowerCase().includes(n));
  return `General outlook only, from ${rv.rivals.length} of the biggest `
    + `companies of this service, home pages read ${rv.readOn}: `
    + `${clean ? said : 'what they show first and how a visitor finds the '
      + 'products.'} None is named or followed (4yj, 4yk).`;
}

const first = (t) => String(t ?? '').split(/(?<=\.)\s/)[0];

function caseOf(f) {
  const c = f.concept;
  return [`Hook: ${c.headline.en}`,
    `Who stops: ${f.audience || 'the reader the signed brief names'}`,
    `Why stay: ${first(c.motion)} ${c.leadBelief ?? ''}`.trim(),
    'Share, save, comment: none: a website page, not a post.',
    `Origin: signed website-concept, ${c.id}.`,
    `Pattern and asset: ${c.sectorPattern ?? 'as the concept sets'}; the `
      + 'client\'s own screens.'].join('\n');
}

function recordsOf(f, gates) {
  const screens = (f.products ?? []).flatMap((p) => p.used ?? []);
  return [`Arabic gate (4me): ${gates.length ? `passed, records ${
    gates.join(', ')}` : 'no line was sent'}; the client's own legal text `
    + 'is carried as filed.',
  `Sources: the client's screens ${screens.join(', ') || 'none'}; signed `
    + `website-concept v${f.versions?.['website-concept'] ?? 1}. No image, `
    + 'font or track is added by this document.',
  'Cultural review: code checked UAE only and no compliance claim; the '
    + 'creative director records the review at sign-off.'].join('\n');
}

/** `rv`: rivalsOf(order); `gates`: this version's gate record names. */
export const copyRecord = (order, f, rv, gates) => ({
  outlook: outlookOf(rv).slice(0, 800),
  attentionCase: caseOf(f).slice(0, 1200),
  records: recordsOf(f, [...gates].sort()).slice(0, 2000) });
