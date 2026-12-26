// The live Arabic gate of the social order: the Arabic editor, a second
// reviewer on another model and the writer for repairs, all Claude,
// metered under the order's job (4me, 4mn). A client's signed brand sheet
// goes before every seat's task, and their kept name stays in Latin
// letters (4pu).
import fs from 'node:fs';
import { liveSay } from './arabic-say.mjs';
import { gateShelf } from './talk-shelf.mjs';

const root = new URL('../../', import.meta.url).pathname;
/** The seat, told the client's signed Arabic register first. */
export const withSheet = (seat, sheet) => (sheet ? { ...seat,
  ask: (task) => seat.ask('The client\'s signed Arabic brand sheet; hold '
    + `the text to it:\n${sheet}\n\n${task}`) } : seat);

export const liveArabicGate = ({ jobsRoot, jobOf, repo = root,
  brandOf = async () => undefined }) => {
  const gate = liveGateOf({ jobsRoot, jobOf, repo, brandOf });
  gate.say = ({ o, id }) => liveSay({ job: jobOf(o), jobsRoot, order: o,
    service: 'social-content', step: `social-arabic-talk-${id}` });
  return gate;
};

const liveGateOf = ({ jobsRoot, jobOf, repo, brandOf }) => async (
  lines, { c, o, id }) => {
  const g = await import('../../packages/arabic-gate/src/index.ts');
  const runtime = JSON.parse(fs.readFileSync(
    `${root}org/runtime.json`, 'utf8'));
  const rt = g.marketingRuntimeSeats(runtime);
  const brand = await brandOf(c, o);
  const sheet = brand?.arabicSheet ? JSON.stringify(brand.arabicSheet) : '';
  const seat = (name, role, model) => withSheet(g.marketingClaudeSeat(
    name, { repo, role, job: jobOf(o), jobsRoot,
      service: 'social-content', order: o,
      step: `social-arabic-${id}` }, model), sheet);
  return g.marketingArabicApproved({ subject: `social-${o}-${id}`, lines,
    ...(brand?.keptName ? { keptBrand: { name: brand.keptName } } : {}) }, {
    editor: seat('arabic-editor', 'arabic-editor', rt.editor),
    second: seat('arabic-second', 'arabic-editor', rt.second),
    writer: seat('writer', 'copywriter', rt.editor),
    ruler: seat('ruler', 'creative-director',
      g.marketingRulerModel(runtime)),
    talks: gateShelf(jobsRoot, jobOf(o)) })
    .then((r) => ({ approved: r.approved, lines: r.lines,
      record: r.record, heldBecause: r.record.heldBecause }));
};
