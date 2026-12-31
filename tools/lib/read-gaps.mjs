// The business read lists what it could not state ("8. Open fields:").
// Each that waited on a fact of the client's goes to our team, whole:
// a paid order puts no question to the client (5dq). A field that is ours
// (fonts we choose, the strategist's scan) is no gap.
import { fileHeld } from './held-file.mjs';
import { tellTeam } from './team-gap.mjs';

const SECTION = /^\s*\d+\.\s*Open fields:?\s*$/im;
const OURS = /which we choose|we choose|\(the [a-z ]*strategist/i;
/** A licence or a permit: nothing is made without it. */
const LEGAL = /licen[cs]e|permit/i;

/** The open-field lines of a business read, text as written. */
export function openFieldsOf(text) {
  const at = String(text).search(SECTION);
  if (at < 0) return [];
  const lines = String(text).slice(at).split('\n').slice(1);
  const out = [];
  for (const l of lines) {
    if (l.trim() === '') break;
    const m = /^\s*[-*]\s+(.*)$/.exec(l);
    if (m) out.push(m[1].trim());
  }
  return out;
}

/** The name of a field's row: its topic, before any bracket or clause. */
const pointOf = (field) => field.replace(/^not known:\s*/i, '')
  .split(/\s*[(]|,\s*which|\.\s/)[0].toLowerCase().replace(/^the\s+/, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

/** One team row for each field the client's facts left open; a legal
 * must holds the order in `file` until the team answers. */
export function tellReadGaps(order, text, seat, file) {
  for (const field of openFieldsOf(text)) {
    if (OURS.test(field) || !/^not known/i.test(field)) continue;
    const matter = `read-gap:${pointOf(field)}`;
    if (!LEGAL.test(field)) tellTeam({ matter, seat, order, why: field });
    else {
      fileHeld(file, { matter, seat, why: 'fault of our checklist: legal '
        + `must, nothing is made without it, the order waits. ${field}` });
    }
  }
}
