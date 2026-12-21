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

/** The points of the block's word, as plain numbers for the page.
 * `make` can stand in for the shaper in a test. */
export async function shapeOf(props, make) {
  const word = String(props.word ?? '').trim();
  if (!word) throw new Error('the word is empty');
  const shaper = make ?? (await pk('particle-form')).formFromWord;
  const s = await shaper(word, { width: 480, height: 200, count: 900,
    seed: props.seed ?? 1 });
  return { width: s.width, height: s.height,
    home: [...s.home].map((n) => Math.round(n * 10) / 10) };
}
