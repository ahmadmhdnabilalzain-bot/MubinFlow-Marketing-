// The one place an order's positioning is had (LEDGER 4zd, 4zq): the
// filed one of its signed brief, else what the client said (their
// profile), else a draft, marked as ours. A part none of them holds is
// named as missing; nothing is made up here.
import {
  marketingDossierData, marketingDossierFor,
} from '../../packages/contract/src/marketing-dossier-read.ts';
import { readDossier } from './client-dossier.mjs';
import { withoutGone } from './client-dossier-gone.mjs';
import { FIELDS } from './social-positioning.mjs';

export const OURS = 'drafted by us, not yet confirmed by the client';
const LISTS = [...FIELDS.slice(1), 'proof', 'notYet'];
const AREA = { notYet: 'not-yet' };
const SOURCE = 'the client, in their profile';
const UNTOLD = 'not told';

const linesOf = (x) => [x ?? []].flat().filter((l) => l?.say?.trim());

const buyerOf = (b, source) => ({ who: b.who ?? b.say,
  say: b.say ?? `${b.who}; decides: ${b.decides ?? UNTOLD}`,
  decides: b.decides ?? UNTOLD, wants: b.wants ?? UNTOLD,
  source: source ?? b.source });

// what the client said themselves, as positioning lines
function asked(facts) {
  const of = (area) => facts.filter((f) => f.area === area).map((f) => ({
    say: marketingDossierData(f.say), source: SOURCE }));
  const buyers = of('buyer');
  return { buyer: buyers.length ? buyerOf({ say: buyers.map((b) => b.say)
    .join('; ') }, SOURCE) : undefined,
  ...Object.fromEntries(LISTS.map((k) => [k, of(AREA[k] ?? k)])) };
}

const ours = (p) => p && { ...p,
  ...(p.buyer ? { buyer: { ...p.buyer, source: OURS } } : {}),
  ...Object.fromEntries(LISTS.map((k) => [k, linesOf(p[k]).map((l) => ({
    ...l, source: OURS }))])) };

// each part from the first that holds it
function joined(sources) {
  const from = {};
  const positioning = {};
  for (const k of ['buyer', ...LISTS]) {
    const got = sources.find(([, p]) => k === 'buyer'
      ? p?.buyer?.say || p?.buyer?.who : linesOf(p?.[k]).length);
    const held = got?.[1][k];
    if (k === 'buyer') {
      if (held) positioning.buyer = buyerOf(held);
    } else positioning[k] = linesOf(held);
    if (got) from[k] = got[0];
  }
  return { positioning, from };
}

/** `filed` is the signed brief's positioning; `draft({missing, facts})`
 * writes the parts nobody gave and is only asked when some are missing.
 * Answers {positioning, from, missing}: `positioning` is undefined while
 * a part a writer must know is still missing. */
export async function positioningForOrder(records, client,
  { filed, draft, product, about, older } = {}) {
  const dossier = await readDossier(records, client, { older });
  const { facts } = marketingDossierFor(dossier, { product, about });
  const known = [['filed', filed && withoutGone(dossier, filed)],
    ['asked', asked(facts)]];
  let got = joined(known);
  const lacks = () => FIELDS.filter((k) => !got.from[k]);
  if (draft && lacks().length) {
    const made = await draft({ missing: lacks(), facts });
    got = joined([...known,
      ['ours', ours(made && withoutGone(dossier, made))]]);
  }
  const missing = lacks();
  return { positioning: missing.length ? undefined : got.positioning,
    from: got.from, missing };
}
