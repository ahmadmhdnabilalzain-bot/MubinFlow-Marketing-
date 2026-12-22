// What the knowledge door judges of the Arabic gate writer's answer
// (LEDGER 4sk, 4rb): the size-word rule reads the LINE records the gate
// will take (parseRewrite), not the writer's commentary beside them.
const RECORD = /^LINE\b\s*[^:]*?\s*:\s*(.*)$/u;
const SIZE = 'copyAmbitionFaults:';

/** The bodies of the LINE records, or null when there is none. */
export function rewriteLines(text) {
  const bodies = text.split('\n')
    .map((raw) => RECORD.exec(raw.replace(/^[\s*>-]+/, '').trim())?.[1]
      ?.trim())
    .filter(Boolean);
  return bodies.length ? bodies.join('\n') : null;
}

const strings = (v) => {
  if (typeof v !== 'string') {
    return v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  }
  const inner = /^\s*[[{]/.test(v) ? parsed(v) : null;
  return inner ? strings(inner) : [v];
};
function parsed(text) {
  const [from, to] = [text.search(/[[{]/), text.search(/[\]}][^\]}]*$/)];
  try { return JSON.parse(text.slice(from, to + 1)); } catch { return null; }
}

/** An adjusted draft comes with a note on each adjustment
 * (`outcomes`): the notes are for the reviewer, the draft is the copy.
 * The draft's own texts, one a line, or null for any other answer. */
export function adjustedText(text) {
  const j = parsed(text);
  if (!Array.isArray(j?.outcomes)) return null;
  const { outcomes: _notes, ...rest } = j;
  return strings(rest).join('\n');
}

/** The faults of an answer. `check(text)` is the door's own check. */
export async function answerFaults(c, text, check) {
  const all = await check(text);
  const lines = c.answers === 'lines' ? rewriteLines(text)
    : adjustedText(text);
  if (lines === null) return all;
  return [...all.filter((f) => !f.startsWith(SIZE)),
    ...(await check(lines)).filter((f) => f.startsWith(SIZE))];
}
