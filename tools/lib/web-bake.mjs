// Build-time work for a block that cannot run in a page (R2): a
// word shaped by vector-kit (Node only) for particle-form; the points
// are made in Node and sent to the page.
import path from 'node:path';
import { register } from 'tsx/esm/api';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const pk = async (n) => {
  register();
  return import(path.join(ROOT, `packages/${n}/src/index.ts`));
};

/** The points of the block's path (when it has one) or word, as plain
 * numbers for the page. `make` can stand in for the word shaper in a
 * test; a path needs no font and is always shaped by the package. */
export async function shapeOf(props, make) {
  const d = String(props.path ?? '').trim();
  const word = String(props.word ?? '').trim();
  if (!d && !word) throw new Error('the word is empty');
  const opts = { width: 480, height: 200, count: 900,
    seed: props.seed ?? 1 };
  const pf = await pk('particle-form');
  let s;
  if (d) {
    try { s = pf.formFromPath(d, opts); } catch (e) {
      throw new Error(`the path has no outline to form (${e.message})`);
    }
    if (!s.count) throw new Error('the path has no outline to form');
  } else s = await (make ?? pf.formFromWord)(word, opts);
  return { width: s.width, height: s.height,
    home: [...s.home].map((n) => Math.round(n * 10) / 10) };
}
