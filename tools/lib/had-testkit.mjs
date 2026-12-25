import { CONTENT, pointsOf } from './talk-content.mjs';

/** A stand-in seat's yes to a ruling, as a real seat is asked to give it. */
export const had = (words) => JSON.stringify({ confirmed: true, words });

/** A manager's ruling as a stand-in gives it. */
export const ruled = (words, stands = true) =>
  JSON.stringify({ stands, words });

/** One stand-in seat for every move of a talk: what `prompt` asks for. */
export const toTalk = (prompt, words, stands = true) => {
  if (/"stands"/.test(prompt)) return ruled(words, stands);
  if (!/"confirmed"/.test(prompt)) return words;
  // no seat takes a version while faults are listed against it
  return /"faults":\[\\?"/.test(prompt)
    ? JSON.stringify({ confirmed: false, words }) : had(words);
};

/** A talk seat of the rule reader: `words` in the shape the move asks. A
 * ruling here does not let the draft stand. */
export const ruleSeat = (q, words) => {
  const asked = `${q.system}${q.task}`;
  if (/"settled"/.test(q.system)) {
    return JSON.stringify({ settled: true, words });
  }
  return /"stands"|"confirmed"/.test(asked) ? toTalk(asked, words, false)
    : JSON.stringify({ words });
};

/** `words` with every labelled line a turn of `kind` must carry. */
export function whole(kind, words) {
  const said = 'the handle on page two is bent to the left';
  const ids = [...pointsOf(kind), ...CONTENT.kinds[kind].each?.points ?? []];
  return [words, ...ids.map((p) => `${p.id}: ${p.as
    ? 'None: nothing on the piece' : said}`)].join('\n');
}
