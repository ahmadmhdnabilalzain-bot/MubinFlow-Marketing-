// The live Arabic gate of the social order: the Arabic editor, a second
// reviewer on another model and the writer for repairs, all Claude,
// metered under the order's job (4me, 4mn). For our own order the signed
// brand sheet of our site goes before every seat's task, and the brand
// stays in Latin letters (4pu).
import { casedSeat } from './ruling-case.mjs';
import fs from 'node:fs';
import { liveSay } from './arabic-say.mjs';
import { OWN } from './social-own-order.mjs';
import { onGateShelf } from './talk-shelf.mjs';

const root = new URL('../../', import.meta.url).pathname;
const SHEET = 'org/own-site/arabic-brand-sheet.json';
// its long texts are filed as split lines
const joined = (k, v) => (v?.$lines ? v.$lines.join(' ') : v);
const OUR_BRAND = 'MubinFlow';

/** The seat, told the client's signed Arabic register first. */
export const withSheet = (seat, sheet) => (sheet ? { ...seat,
  ask: (task) => seat.ask('The client\'s signed Arabic brand sheet; hold '
    + `the text to it:\n${sheet}\n\n${task}`) } : seat);

const ours = (o) => o === OWN.order;

export const liveArabicGate = ({ jobsRoot, jobOf, repo = root }) => {
  const gate = liveGateOf({ jobsRoot, jobOf, repo });
  gate.say = ({ o, id }) => liveSay({ job: jobOf(o), jobsRoot, order: o,
    service: 'social-content', step: `social-arabic-talk-${id}` });
  return gate;
};

const liveGateOf = ({ jobsRoot, jobOf, repo }) => async (lines, { o, id }) => {
  const g = await import('../../packages/arabic-gate/src/index.ts');
  const runtime = JSON.parse(fs.readFileSync(
    `${root}org/runtime.json`, 'utf8'));
  const rt = g.marketingRuntimeSeats(runtime);
  const sheet = ours(o) ? JSON.stringify(JSON.parse(fs.readFileSync(
    `${root}${SHEET}`, 'utf8'), joined).body) : '';
  const seat = (name, role, model) => withSheet(g.marketingClaudeSeat(
    name, { repo, role, job: jobOf(o), jobsRoot,
      service: 'social-content', order: o,
      step: `social-arabic-${id}` }, model), sheet);
  return onGateShelf(jobsRoot, jobOf(o), (talks) =>
    g.marketingArabicApproved({ subject: `social-${o}-${id}`, lines,
    ...(ours(o) ? { keptBrand: { name: OUR_BRAND } } : {}) }, {
    editor: seat('arabic-editor', 'arabic-editor', rt.editor),
    second: seat('arabic-second', 'arabic-editor', rt.second),
    writer: seat('writer', 'copywriter', rt.editor),
    ruler: casedSeat(seat('ruler', 'creative-director',
      g.marketingRulerModel(runtime)), { job: jobOf(o),
      root: jobsRoot ?? process.env.MF_JOBS_ROOT }),
    talks })).then((r) => ({ approved: r.approved, lines: r.lines,
      record: r.record, heldBecause: r.record.heldBecause }));
};
