// A name drawn from a face by code (LEDGER 5bd): shaped, spaced by area,
// changed once, joined into one clean outline. The same road without a
// change is what the craft gate compares with.
import './logo-tsx.mjs';
import { changesFor, applied } from './lettering-change.mjs';
import { FACES, dOf, isArabic, shapeName } from './lettering-face.mjs';
import { spaced } from './lettering-space.mjs';

export { FACES };

const { pathOf, dataOf } = await import(new URL(
  '../../packages/vector-kit/src/paper.ts', import.meta.url).href);

/** Which word each glyph is in, so spacing stays inside a word. */
const wordsOf = (glyphs) => {
  let word = 0, last = -Infinity;
  return glyphs.map((g) => {
    const xs = g.cmds.flatMap((c) => c.filter((_, i) => i % 2));
    const from = Math.min(...xs);
    if (from - last > 150) word += 1;
    last = Math.max(...xs);
    return word;
  });
};

function shaped(face, name, optical) {
  const s = { ...shapeName(face, name), face };
  // joined Arabic is spaced by its joins and word shapes: left as set
  if (optical && !isArabic(name)) {
    s.glyphs = spaced(s.glyphs, wordsOf(s.glyphs), s);
  }
  return s;
}

export const options = (face, name, { symbol } = {}) =>
  changesFor(name, shaped(face, name, true), symbol);

/** Commands, or path data as it is. */
const part = (x) => pathOf(typeof x === 'string' ? x : dOf(x));

/** { d, svg, capTop, baseline } in font units, y down. */
export function draw(face, name, change, { optical = true } = {}) {
  const shape = shaped(face, name, optical);
  const { glyphs, add, cut } = applied(change, shape);
  let item = pathOf(dOf(glyphs[0].cmds));
  for (const g of glyphs.slice(1)) item = item.unite(pathOf(dOf(g.cmds)));
  if (add) item = item.unite(part(add));
  if (cut) item = item.subtract(part(cut));
  const d = dataOf(item);
  return { d, capTop: -shape.cap, baseline: 0, label: name,
    svg: `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>` };
}
