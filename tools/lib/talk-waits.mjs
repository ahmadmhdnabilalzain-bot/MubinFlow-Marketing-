// The ruled talks a run leaves open although its maker is willing to
// change the work. Each names, in tools/talk-waits.json, the line of code
// that starts the change, or that holds it once both paid makes are spent.
const text = (v) => String(v ?? '').trim();

/** `results`: the probes' outcomes under a planted ruling; `rows` the
 * list; `read(file)` a file's text. [] when nothing is wrong. */
export function waitFaults(results, rows, read) {
  const waiting = results.filter((r) => r.ruled && !r.talk?.acted)
    .map((r) => r.id);
  const out = waiting.filter((id) => !rows.some((r) => r.id === id))
    .map((id) => `${id}: a ruling whose change nothing starts`);
  for (const r of rows) {
    if (!results.some((x) => x.id === r.id)) continue;
    if (!waiting.includes(r.id)) {
      out.push(`${r.id}: listed, but it no longer waits`);
    } else if (!text(r.line) || !read(r.file).includes(text(r.line))) {
      out.push(`${r.id}: ${r.file} no longer holds its line`);
    } else if (!text(r.reason)) out.push(`${r.id}: no reason`);
  }
  return out;
}
