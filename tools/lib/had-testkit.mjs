/** A stand-in seat's yes to a ruling, as a real seat is asked to give it. */
export const had = (words) => JSON.stringify({ confirmed: true, words });

/** A manager's ruling as a stand-in gives it. */
export const ruled = (words, stands = true) =>
  JSON.stringify({ stands, words });

/** One stand-in seat for every move of a talk: what `prompt` asks for. */
export const toTalk = (prompt, words, stands = true) => {
  if (/"stands"/.test(prompt)) return ruled(words, stands);
  return /"confirmed"/.test(prompt) ? had(words) : words;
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

/** The talk seat of a social order: the director takes a version only
 * where it is shown no fault; other moves as `toTalk`. */
export const readingSeat = async (task) => {
  const asked = String(task);
  if (!asked.startsWith('You were handed a piece')) {
    return toTalk(asked, 'The best version goes on.');
  }
  const clean = asked.includes('"faults":[]');
  return JSON.stringify({ settled: clean,
    words: clean ? 'I take it.' : 'It is not there yet.' });
};
