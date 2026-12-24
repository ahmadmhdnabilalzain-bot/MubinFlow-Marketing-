// What a page's picture set must be, the recorded yes, and what making
// may send (LEDGER 5cx, 5bq, 5cm). No count is set here: a seat decides
// how many, and none needs its reason.
import crypto from 'node:crypto';

export const WHY = ['whom', 'change', 'scene', 'whyThis', 'learnsFrom'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const said = (v) => typeof v === 'string' && v.trim().length >= 3;
export const shaOf = (s) => crypto.createHash('sha256').update(s)
  .digest('hex');

function itemFaults(x) {
  const bad = [];
  const need = (ok, what) => { if (!ok) bad.push(`${x?.id}: ${what}`); };
  need(ID.test(x?.id ?? ''), 'id is not a short lower-case name');
  need(said(x?.place), 'no place on the page');
  need(said(x?.question), 'no buyer question');
  for (const k of WHY) need(said(x?.why?.[k]), `why.${k} is missing`);
  if (x?.kind === 'real') {
    need(said(x.proves), 'a real screen says what it proves');
  } else if (x?.kind === 'generated') {
    need(['flat', 'layers'].includes(x.layers), 'layers is flat or layers');
    need(x.layers !== 'layers' || said(x.layersWhy), 'say why it is layered');
    need(said(x.aspect), 'no aspect ratio');
  } else bad.push(`${x?.id}: kind is generated or real`);
  return bad;
}

/** Why a set does not stand; [] when it does. */
export function setFaults(set) {
  const items = set?.items;
  if (!Array.isArray(items)) return ['the set has no "items" list'];
  if (!items.length) {
    return said(set.reason) ? [] : ['no picture and no reason given'];
  }
  const bad = items.flatMap(itemFaults);
  const seen = items.map((x) => x?.id);
  for (const id of new Set(seen.filter((v, n) => seen.indexOf(v) !== n))) {
    bad.push(`${id}: named twice`);
  }
  return bad;
}

const generated = (plan) => plan.items.filter((x) => x.kind === 'generated');

/** The plan with `by`'s yes: every prompt as it stood at that moment. */
export function agree(plan, by) {
  if (!said(by)) throw new Error('a yes names who gave it');
  const prompts = Object.fromEntries(generated(plan)
    .map((x) => [x.id, shaOf(x.prompt)]));
  return { ...plan, yes: { by, at: new Date().toISOString(), prompts } };
}

/** Why nothing may be made; [] when what would be sent is what was
 * agreed. */
export function makeProblems(plan) {
  if (!plan.yes) return ['there is no recorded yes for this page'];
  const bad = [];
  for (const x of generated(plan)) {
    const had = plan.yes.prompts[x.id];
    if (!had) bad.push(`${x.id}: was not in the agreed set`);
    else if (had !== shaOf(x.prompt ?? '')) {
      bad.push(`${x.id}: the prompt differs from the one agreed`);
    }
  }
  return bad;
}
