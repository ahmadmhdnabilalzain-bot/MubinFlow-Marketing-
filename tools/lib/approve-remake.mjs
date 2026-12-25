// The maker of a piece `approve` decides on, and how a ruling on it is
// carried out: the seat named on the piece's own record writes it anew.
import fs from 'node:fs';
import path from 'node:path';
import { documentMark, documentOf } from './approval-gate.mjs';
import { isVisual } from './seat-eyes.mjs';

/** The pieces another order makes and approves on its own road. */
const ELSEWHERE = { 'copy-deliverable': 'the social order',
  'business-kit': 'the logo order' };

/** A missing input this command cannot file, with the step that does. */
export const namingStep = (line) => (line.includes(
  ': copy-deliverable is not signed off') ? `${line}: the social order `
  + 'makes and signs it on its own road, not this command' : line);

/** Why this command takes no `artifact`, or null. */
export const decidedElsewhere = (artifact) =>
  (Object.hasOwn(ELSEWHERE, artifact) ? `${artifact} is made and approved `
    + `in ${ELSEWHERE[artifact]}, not by this command` : null);

/** The seat the piece's own record names, or undefined. */
export function makerOnRecord(order, artifact) {
  const made = (order.records ?? []).findLast((r) => r.kind === 'make'
    && r.artifact === artifact && r.role);
  const doc = documentOf(order, artifact);
  return made?.role ?? (doc?.kind === 'sign-off' ? undefined : doc?.role);
}

/** The new version beside the one it replaces, on a record of its own. */
function fileNew(order, artifact, maker, words) {
  const old = documentOf(order, artifact).files[0];
  const ext = path.extname(old);
  const next = `${old.slice(0, old.length - ext.length)}.ruled-${
    order.records.length}${ext}`;
  fs.writeFileSync(next, words);
  order.records.push({ artifact, role: maker, kind: 'make',
    files: [next] });
}

/** `maker`, `rework`, `work` and `docMark` of the approval of `subject`. A
 * picture or a piece with no filed document cannot be written anew here,
 * so it gets no `work` and its ruled talk stays held. */
export function remaker({ order, subject, ask, text }) {
  const maker = makerOnRecord(order, subject);
  let mark = documentMark(order, subject);
  const docMark = () => mark;
  if (!maker || isVisual(subject) || !documentOf(order, subject)) {
    return { maker, docMark };
  }
  return { maker, docMark, work: text, rework: async (artifact, why) => {
    const r = await ask({ kind: 'remake', seat: maker, artifact,
      question: why.join(' '), positions: [] });
    const words = r?.words?.trim();
    if (!words) return;
    fileNew(order, artifact, maker, words);
    mark = documentMark(order, artifact);
  } };
}
