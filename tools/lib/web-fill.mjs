// The client's own content for a markup block (R2B): read from the
// fallback markup under the mount, at build time, by the same reader
// the page runs. A block with no content, or a picture that is not a
// file of the order, is refused in words; no sample text is ever used.
import path from 'node:path';
import { register } from 'tsx/esm/api';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
let reader;
const tools = async () => {
  if (!reader) {
    register();
    reader = await import(path.join(root,
      'tools/lib/web-runtime/markup/fill.ts'));
  }
  return reader;
};

/** Sentences for one mount; `given` are the props the model wrote,
 * `full` those with the defaults (the headline is never defaulted). */
export async function fillFaults(id, inner, given, full, files) {
  const { fillOf, FILLED } = await tools();
  if (!FILLED.includes(id)) return [];
  const f = fillOf(id, inner, { ...full, text: given.text });
  if (!f.ok) return [f.why];
  const bad = (f.props.files ?? []).filter(
    (p) => !files.includes(String(p).replace(/^\//, '')));
  return bad.map((p) => `${id}: "${p}" is not a file of this order`);
}
