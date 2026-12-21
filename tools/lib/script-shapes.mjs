// Script shapes (W-PLAN-TRACE, step 2): when a piece names a shape
// (explainer, launch, ad, testimonial, short film) the film plan must
// hold its beats in order, each beat on whole shots, with the timings
// inside the stated length. INTERFACE with W-AD-SCRIPTS: the shapes
// below are stubs in the shape that work will fill. A shape is an
// ordered list of beats; a beat is { id, start: [lo, hi], max? } where
// `start` is the window, as shares of the stated length, in which the
// beat may begin, and `max` the most seconds the beat may last. Once
// W-AD-SCRIPTS' files are merged, call `registerShapes(shapes)` with
// theirs (same form) and the stubs are replaced by name. Free.
// W-AD-SCRIPTS has landed: `explainer` and `launch` below are REGISTERED
// from packages/engine/src/marketing/ad-script-shapes.ts (SHAPE_BEATS),
// the one source of truth; tools/script-shapes-sync.test.mjs fails if
// the two disagree. The other three stay stubs here until written.
import './ts-load.mjs';
const real = await import(
  '../../packages/engine/src/marketing/ad-script-shapes.ts');

export const SHAPES = {
  ad: [{ id: 'hook', start: [0, 0], max: 3 }, { id: 'problem',
    start: [0, 0.4] }, { id: 'solution', start: [0.2, 0.75] },
  { id: 'proof', start: [0.4, 0.95] }, { id: 'cta', start: [0.65, 1],
    max: 10 }],
  explainer: [{ id: 'hook', start: [0, 0], max: 4 }, { id: 'problem',
    start: [0, 0.35] }, { id: 'idea', start: [0.15, 0.6] },
  { id: 'steps', start: [0.3, 0.85] }, { id: 'proof', start: [0.5, 0.95] },
  { id: 'cta', start: [0.7, 1], max: 10 }],
  launch: [{ id: 'hook', start: [0, 0], max: 3 }, { id: 'news',
    start: [0, 0.4] }, { id: 'benefit', start: [0.2, 0.75] },
  { id: 'proof', start: [0.4, 0.95] }, { id: 'cta', start: [0.65, 1],
    max: 10 }],
  testimonial: [{ id: 'hook', start: [0, 0], max: 3 }, { id: 'before',
    start: [0, 0.4] }, { id: 'turn', start: [0.25, 0.75] },
  { id: 'after', start: [0.45, 0.95] }, { id: 'cta', start: [0.7, 1],
    max: 10 }],
  'short film': [{ id: 'setup', start: [0, 0] }, { id: 'turn',
    start: [0.25, 0.8] }, { id: 'payoff', start: [0.6, 1] }],
};
// the writer is told `short-film` (ad-script.ts SHAPES): both spellings
// name the one shape
SHAPES['short-film'] = SHAPES['short film'];

/** Replace or add shapes by name (the form above). */
export function registerShapes(more) {
  Object.assign(SHAPES, more);
}
registerShapes(structuredClone(real.SHAPE_BEATS));

/** The beats of a named shape, or undefined. */
export const shapeOf = (name) => Object.hasOwn(SHAPES, name)
  ? SHAPES[name] : undefined;

const secondsOf = (s) => (s?.seconds ?? 4);

/** The window of every beat in seconds: [{ beat, from, to }], or the
 * reasons the beat list does not tile the shots. */
function windowsOf(film, beats) {
  if (!Array.isArray(film.shots)) return { why: 'a named shape is planned '
    + 'on `shots` (beats name their shots s1, s2...), not on a `script`' };
  const n = film.shots.length;
  const out = [];
  let next = 1;
  for (const b of beats) {
    const ids = (b?.shots ?? []).map((x) => Number(String(x).slice(1)));
    const ok = ids.length > 0 && ids.every((x, i) => x === next + i
      && x <= n);
    if (!ok) return { why: `beat ${b?.beat}: its shots are the next `
      + `whole run of shots, named s${next} upward, in order` };
    const from = film.shots.slice(0, next - 1).reduce((a, s) => a
      + secondsOf(s), 0);
    const to = from + ids.reduce((a, x) => a + secondsOf(film.shots[x - 1]),
      0);
    out.push({ beat: b.beat, from, to });
    next += ids.length;
  }
  return next - 1 === n ? { out } : { why: 'the beats leave shots '
    + `s${next} to s${n} outside every beat` };
}

function timingFaults(spec, wins, length) {
  const out = [];
  spec.forEach((b, i) => {
    const w = wins[i];
    const [lo, hi] = b.start;
    if (w.from < lo * length - 0.01 || w.from > hi * length + 0.01) {
      out.push(`beat ${b.id} starts at ${w.from} s; it belongs between `
        + `${+(lo * length).toFixed(1)} and ${+(hi * length).toFixed(1)} `
        + `s of ${length} s`);
    }
    if (b.max !== undefined && w.to - w.from > b.max) out.push(`beat `
      + `${b.id} runs ${w.to - w.from} s; at most ${b.max} s`);
  });
  return out;
}

/** The reasons a film plan does not hold the shape it names; [] when
 * it does or names none. Beats are `film.beats` [{ beat, shots: ['s1'] }]
 * in the shape's order; the stated length is `film.length` seconds. */
export function shapeFaults(film) {
  if (!film || film.shape === undefined) return [];
  const spec = shapeOf(film.shape);
  if (!spec) return [`shape "${film.shape}" is one of ${Object.keys(SHAPES)
    .join(', ')}`];
  if (!(film.length >= 5 && film.length <= 60)) return ['a named shape '
    + 'states `length`, the film\'s seconds (5 to 60)'];
  const beats = Array.isArray(film.beats) ? film.beats : [];
  const names = beats.map((b) => b?.beat);
  if (JSON.stringify(names) !== JSON.stringify(spec.map((b) => b.id))) {
    return [`the ${film.shape} shape has the beats ${spec.map((b) => b.id)
      .join(', ')} in that order; the plan has ${names.join(', ') || 'none'
      }`];
  }
  const w = windowsOf(film, beats);
  if (w.why) return [w.why];
  const total = w.out.at(-1).to;
  // the engine's explainer rule too: within 3 s of the stated length
  const over = total > film.length || total < film.length - 3 ? [`the `
    + `plan runs ${total} s; the stated length is ${film.length} s (the `
    + 'plan fills it, within 3 s)'] : [];
  return [...over, ...timingFaults(spec, w.out, film.length)];
}
