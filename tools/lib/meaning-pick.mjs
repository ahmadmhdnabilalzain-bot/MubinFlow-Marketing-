// Picking a client's earlier lines by meaning (LEDGER 5bz): the
// one-line-per-item index the reader is sent. No model is called here.
export { PICK_SYSTEM, READER_MODEL, arrayIn }
  from './reader-prompts.mjs';
const gist = (d, n) => d.text.replace(/^#+.*\n/, '').replace(/\s+/g, ' ')
  .slice(0, n);
const last = (d) => d.headPath?.at(-1) ?? d.heading;

/** The index of candidates: a line per file, then one numbered line per
 * passage with its heading and first words. */
export function indexLines(docs, chars = 70) {
  const files = new Map();
  docs.forEach((d, i) => {
    const line = ` ${i + 1} ${last(d)}: ${gist(d, chars)}`;
    files.set(d.path, [...files.get(d.path) ?? [], line]);
  });
  return [...files].map(([path, lines]) => `${path}\n${lines.join('\n')}`)
    .join('\n');
}
