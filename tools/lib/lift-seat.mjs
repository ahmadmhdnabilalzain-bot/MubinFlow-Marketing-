// Whether a "stands" lifts, as every road asks it: the reviewer's own words
// on the talk, put to the two seats. It loads none of the seats' own chain,
// so a file the web app loads may use it.
import { liftAsk } from './lift-ask.mjs';

/** A judge that answers in data says its faults in these fields; the rest
 * is what it read off the work, not a finding. */
const faultsIn = (said) => {
  let o = said;
  try { o = typeof said === 'string' ? JSON.parse(said) : said; } catch {
    return said;
  }
  if (typeof o !== 'object' || o === null) return String(said);
  const rows = Array.isArray(o) ? o : o.faults ?? o.adjustments
    ?? Object.values(o);
  return (Array.isArray(rows) ? rows : [rows]).map(faultsIn).join('\n');
};

/** The matter's opening line, where it holds findings: a line code wrote
 * to open the talk ("handed over to be judged") is no word of the
 * reviewer's once it has spoken its own. */
const opening = (t) => (t.turns[0]?.kind === 'event'
  && t.turns.some((x) => x.by === t.asker && x.kind === 'again')
  ? [] : [t.question]);

/** Lines code asked a review to carry: marks, no sentences of it. */
const MARKS = new RegExp('^(?:[\\s>*_#`.-]*verdict:\\s*(?:pass|returned|'
  + 'approved|changes-asked)[\\s*_`.]*|version: [0-9a-f]+|'
  + '\\{"taste":\\s*(?:true|false)\\})$', 'gim');

/** The reviewer's own words on the talk, whole. */
export const reviewOf = (t) => [...opening(t), ...t.turns
  .filter((x) => x.by === t.asker && x.kind === 'again').map((x) => x.text)]
  .map(faultsIn)
  // the numbers of a numbered no are no sentence of it
  .join('\n').replace(MARKS, '').replace(/^\s*\d+[.)]\s*/gm, '');

const workText = (work) => (typeof work === 'string' ? work
  : work?.text ?? JSON.stringify(work ?? ''));

/** Whether a "stands" lifts, over `ask(seat, task, channel)`: the one
 * place every road gets it from. */
// `review`: a road whose talk holds more than findings names them itself
export const liftSeat = (ask) => (t, { work, save, review }) => liftAsk(t, {
  save,
  reviewer: t.asker, taken: [t.asker, t.to, t.ruler],
  work: workText(work),
  review: review ?? reviewOf(t),
  ask: (seat, task) => ask(seat, task, t.channel) });
