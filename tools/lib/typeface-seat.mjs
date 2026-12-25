// The creative director's seat picks the client's typeface at the concept
// step (LEDGER 5cu): English and Arabic together, with a reason, from the
// shelf. A font of the client's own comes first and is kept. The choice
// goes on the brand record; the build reads it from there.
import { claudeAsk } from './claude-ask.mjs';
import { MODEL } from './concept-bench.mjs';
import { SHELF, typefaceOf } from './site-typeface.mjs';
import { withUsage } from './usage.mjs';

const ROLE = 'creative-director';
const STEP = 'typeface';
const SYSTEM = 'You are the creative director of a UAE marketing agency. '
  + 'You choose the two faces one client\'s website is set in, one for '
  + 'English and one for Arabic, that suit that business and sit well '
  + 'together. No face is the default. Answer with JSON only: '
  + '{"latin": "<id>", "arabic": "<id>", "reason": "<one sentence>"}.';

const rows = () => SHELF.map((f) => `- ${f.id}: ${f.family}, ${f.script}, `
  + `tried in ${f.tried.join(' and ')}`).join('\n');

/** The client's own faces that the shelf holds, by script. */
const ownOf = (brand) => Object.fromEntries((brand?.fonts ?? [])
  .flatMap(({ name }) => SHELF.filter((f) => f.family.toLowerCase()
    === name.toLowerCase())).map((f) => [f.script, f.id]));

const taskOf = (order, own, fix) => [
  `The business: ${order.brand?.name ?? order.names?.en ?? 'not named'}.`,
  `Sector: ${order.sector ?? 'not stated'}. ${order.sectorWords ?? ''}`,
  `The faces on the shelf:\n${rows()}`,
  ...Object.entries(own).map(([script, id]) => `The client's own ${script} `
    + `face is "${id}": keep it.`),
  ...(fix.length ? [`Your last answer was refused: ${fix.join('; ')}.`] : []),
].join('\n\n');

const readJson = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); } catch {
    return {};
  }
};

/** Files brand.typeface on `order`; [] when it stands, else why not. */
export async function chooseTypeface(order, ask) {
  const brand = order.brand ?? {};
  if (brand.typeface) return typefaceOf(brand, { arabic: true }).faults;
  const missing = typefaceOf(brand, { arabic: true }).faults
    .filter((x) => x.includes('not on the shelf'));
  if (missing.length) return missing;
  const own = ownOf(brand);
  const kind = Object.keys(own).length ? 'own' : 'picked';
  let faults = [];
  for (let round = 0; round < 2; round += 1) {
    const said = own.latin && own.arabic ? {} : readJson((await ask({
      system: SYSTEM, task: taskOf(order, own, faults) })).text);
    const typeface = { kind, latin: said.latin, arabic: said.arabic,
      ...(said.reason ? { reason: said.reason } : {}),
      ...(own.latin && own.arabic ? own : {}) };
    const next = { ...brand, typeface };
    faults = typefaceOf(next, { arabic: true }).faults;
    if (!faults.length) {
      order.brand = next;
      return [];
    }
  }
  return faults;
}

/** The seat through the usage gateway, as the flow's other seats are. */
export const seatAsk = (deps, job) => (q) => withUsage({ job, step: STEP,
  role: ROLE, service: 'website', root: deps.jobsRoot }, () =>
  (deps.ask ?? claudeAsk)({ ...q, job, role: ROLE, model: MODEL,
    step: 'review' }));

/** What every writer of a concept is told, once the choice is filed. */
export function typefaceLine(order) {
  const { faces } = typefaceOf(order?.brand, { arabic: true });
  if (!faces.length) return '';
  return `The client's typeface: ${faces[0].family} for English and ${
    faces[1].family} for Arabic. Set every word the client sees in these `
    + 'two, and name no other face.\n';
}
