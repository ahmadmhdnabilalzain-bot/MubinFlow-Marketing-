// The one record of a held run, on the approval road (order.approvals) and
// the people road (people/held.json). The host reads it and tells the
// Account Manager; the run itself ends with the record's sentence.

import org from '../../org/org.json' with { type: 'json' };
import { noteHeld } from './paid-held.mjs';
import { HELD_TO } from './held-to.mjs';

// the agents of the org: the one list, as org/org.json holds it
const AGENTS = new Set(org.agents.map((a) => a.id));

const sentence = (why) => {
  const s = String(why).replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
};

/** `order` is the job number, `matter` what is held, `seat` who was asked.
 * The row holds the order it names (held-rows.mjs), so it must name one. */
export const heldRow = ({ order, matter, seat, why, at, piece, places,
  handUp, clock, open, unread, settled, reason, talk, ...more }) => {
  if (!order) {
    throw new Error(`the held row for ${matter} names no order, so it `
      + `would hold nothing: ${why}`);
  }
  // a reason that is a talk's names its talk, or nothing would end it
  if (more.owner && !talk) {
    throw new Error(`the held row for ${matter} is a talk's and names none`);
  }
  // no row is written around a name that is not there; an error it
  // quotes may still say the word
  if (matter === undefined || seat === undefined
    || /^\s*undefined\b|\bundefined is held\b/i.test(why)) {
    throw new Error(`the held row for ${matter} names what is not there: ${
      why}`);
  }
  // the door of the tools road: it throws, in a run as in a test
  if (!AGENTS.has(seat)) {
    throw new Error(`the held row for ${matter} asks ${seat}, not one of `
      + `the agents: ${why}`);
  }
  noteHeld();
  return { kind: 'held', order, matter, seat, to: HELD_TO,
    why: sentence(why), at, ...(handUp && { handUp }),
    ...(piece && { piece, places }),
    // the order's clock asks it again (order-held.ts)
    ...(clock && { clock }),
    ...(open && { open }), ...(unread && { unread }),
    ...(settled && { settled }), ...(reason && { reason }),
    ...(talk && { talk }), ...more };
};

/** The error that ends a held run: no caller may take it for a result. */
export const heldError = (row, how) => Object.assign(
  new Error(how ? `${row.why} ${sentence(how)}` : row.why),
  { held: row, unprepared: true });
