// LEDGER 4ov, 4ow: a video reference of the floor (a film the owner
// named as a quality reference) has no pictures; its evidence is its
// motion note (org/motion-notes/<sha256 of the film>.json, LEDGER 4or).
// A reference entry names the hash as `note`. With a valid note it is
// seen, and judged on motion; without one, or with one below the rules
// of 4os, it is not seen and blocks a pass as a missing picture does.
import { readNote, noteProblems } from './motion-notes.mjs';

const absent = 'a film is judged on its motion note, not on this';

/** The video references of the floor list: [{ id, note, kinds }]. */
export const videoReferences = (floor) => floor.groups.flatMap((g) =>
  g.references.filter((r) => typeof r.note === 'string')
    .map((r) => ({ id: r.id, note: r.note, kinds: r.kinds ?? g.kinds })));

/** Why a reference's note cannot be its evidence ([] when it can). */
export function videoNoteProblems(note, root) {
  const n = readNote(note, root);
  if (!n) return [`no note org/motion-notes/${note}.json`];
  return n.sha256 === note ? noteProblems(n)
    : ['the note is for another video'];
}

/** The evidence entries (as evidenceOf gives them: a list with its
 * `aspects`) of the video references that have a valid note. */
export function videoEvidence(floor, aspectsOf, root) {
  const out = {};
  for (const r of videoReferences(floor)) {
    if (videoNoteProblems(r.note, root).length > 0) continue;
    const all = new Set(r.kinds.flatMap((k) => aspectsOf(k)));
    const aspects = Object.fromEntries([...all].map((a) => [a,
      a === 'motion' ? 'pictures' : 'absent']));
    out[r.id] = Object.assign([`org/motion-notes/${r.note}.json`],
      { aspects, aspectPictures: [], absent });
  }
  return out;
}
