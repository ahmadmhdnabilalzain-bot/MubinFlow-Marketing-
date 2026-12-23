// A library design placed on a page (LEDGER 4yk): at build time only the
// chosen design's shader and numbers are put on its mount, so a visitor
// never downloads the whole library.
import path from 'node:path';
import { register } from 'tsx/esm/api';

const SRC = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '../../packages/shader-library/src/looks');

async function library() {
  register();
  const at = (f) => import(path.join(SRC, f));
  const [rows, t, s, u, g] = await Promise.all(['looks.json', 'techniques.ts',
    'schema.ts', 'uniforms.ts', 'glsl.ts'].map((f) => (f.endsWith('json')
    ? import(path.join(SRC, f), { with: { type: 'json' } }) : at(f))));
  return { rows: rows.default, ...t, ...s, ...u, ...g };
}

/** What the maker wrote on the mount; the page's defaults are not it. */
const givenOf = (text) => {
  try { return JSON.parse(text || '{}'); } catch { return {}; }
};

/** Settings the maker named that the design takes. */
function settingsOf(given, schema) {
  const names = { speed: 'speed', colour1: 'colour1', colour2: 'colour2',
    calm: 'calmBehindWords', textSide: 'textSide' };
  return Object.fromEntries(Object.entries(names)
    .filter(([p, k]) => given[p] !== undefined && given[p] !== 'auto'
      && schema.controls.some((c) => c.key === k))
    .map(([p, k]) => [k, given[p]]));
}

/** The mount's props with `baked` for the runtime, or the fault. */
export async function bakeDesign(props, propsText) {
  const lib = await library();
  const row = lib.rows.find((r) => r.id === props.design);
  if (!row) {
    return { faults: [`shader-extra: design "${props.design}" is not one `
      + 'of the library\'s designs; use an id the picker handed you'] };
  }
  const t = lib.marketingTechniqueById(row.tech);
  const schema = lib.marketingLookSchema(row, t);
  const given = givenOf(propsText);
  const v = lib.marketingLookNormalise(schema, settingsOf(given, schema));
  const k = lib.marketingLookUniforms(row, t, schema, v);
  const sided = row.choices.some((c) => c.key === 'textSide');
  const baked = { vs: lib.LOOK_VERTEX, fs: lib.marketingLookFragment(t.body),
    s: [...k.s], c: [...k.c], b: k.b, n: k.n, g: k.g, e: k.e,
    speed: k.speed, loop: lib.LOOP_SECONDS, still: t.stillAt,
    maxDpr: Math.min(props.maxDpr ?? 1.5, 2),
    auto: sided && !['left', 'right'].includes(given.textSide) };
  return { props: { design: row.id, baked } };
}
