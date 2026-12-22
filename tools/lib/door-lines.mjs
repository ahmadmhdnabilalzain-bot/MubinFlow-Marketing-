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

/** The faults of an answer. `check(text)` is the door's own check. */
export async function answerFaults(c, text, check) {
  const all = await check(text);
  const lines = c.answers === 'lines' ? rewriteLines(text) : null;
  if (lines === null) return all;
  return [...all.filter((f) => !f.startsWith(SIZE)),
    ...(await check(lines)).filter((f) => f.startsWith(SIZE))];
}
