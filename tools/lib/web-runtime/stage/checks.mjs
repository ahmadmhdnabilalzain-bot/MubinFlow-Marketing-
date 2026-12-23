// What the assembler checks for the stage blocks before it builds:
// each refusal is a sentence the model can act on. The picture is the
// mount's own <img> and must be a file of the order; the page's
// parameters must be names a style sheet can read.
import path from 'node:path';
import { PICTURE_HOST } from '../registry.mjs';
import { altFaults, fxFaults } from '../fx/checks.mjs';
import { cursorFaults } from '../fx/cursor-check.mjs';
import { fxPieceFaults } from '../fx/fx-check.mjs';
import { scrollFaults } from '../fx/scroll-check.mjs';
import { sectionFaults } from '../section/checks.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..', '..', '..');
const NAME = /^[a-z][A-Za-z0-9_]{0,39}$/;
const FX = { 'blur-lens-effects': ['fx-blur-lens/src/register',
  'registerBlurLens'], 'distort-effects': ['fx-distort/src/effects',
  'registerDistort'] };

function pictures(d, inner, files) {
  const re = /<img\b[^>]*\ssrc\s*=\s*("([^"]*)"|'([^']*)')/gi;
  const srcs = [...inner.matchAll(re)]
    .map((m) => (m[2] ?? m[3]).replace(/^\//, ''));
  if (!srcs.length) return [`${d.id}: the mount must hold an <img> of a `
    + 'file of this order; it is the picture the block works on'];
  return [...altFaults(d.id, inner), ...srcs.filter((s) => !files.includes(s))
    .map((s) => `${d.id}: the picture "${s}" is not a file of this order`)];
}

const names = (list, what, id) => list.filter((n) => !NAME.test(n))
  .map((n) => `${id}: "${n}" is not a usable ${what} name (a letter, `
    + 'then letters, digits or _, at most 40)');

async function events(d, props) {
  const mod = await import(path.join(root,
    'packages/scene-events/src/block-spec.ts'));
  const bad = names(props.specs.map((s) => s.param), 'parameter', d.id);
  const hover = props.specs.filter((s) => s.kind === 'hover' && !s.duration);
  const own = props.specs.flatMap((s, i) => mod.blockFaults(s)
    .map((f) => `${d.id}: spec ${i + 1} (${s.kind}): ${f}`));
  return [...bad, ...hover.map(() => `${d.id}: a hover needs a duration`),
    ...own];
}

const AUDIO = /<button\b[^>]*\sdata-mf-audio\b[^>]*>\s*[^<\s][^<]*<\/button>/i;

async function variables(d, props, inner) {
  const vs = props.variables;
  const out = names(vs.map((v) => v.name), 'variable', d.id);
  if (new Set(vs.map((v) => v.name)).size !== vs.length) {
    out.push(`${d.id}: two variables share a name`);
  }
  for (const v of vs) {
    if (v.kind === 'number' && !(v.min < v.max)) out.push(`${d.id}: `
      + `"${v.name}" needs min below max`);
  }
  const mod = await import(path.join(root,
    'packages/shader-library/src/variables-block.ts'));
  out.push(...mod.bindFaults(props).map((f) => `${d.id}: ${f}`));
  if (props.source === 'audio' && !AUDIO.test(inner)) out.push(`${d.id}: `
    + 'source audio needs a visible toggle in the mount, a <button '
    + 'data-mf-audio>Sound</button> with words on it; the microphone '
    + 'is asked for only when the visitor presses it');
  return out;
}

/** Faults of effect params, from the layer stack's own check. */
async function effect(d, props) {
  const [file, fn] = FX[d.id];
  const mod = await import(path.join(root, 'packages', `${file}.ts`));
  const stack = await import(path.join(root,
    'packages/layer-stack/src/plan.ts'));
  mod[fn]();
  const v = stack.checkStack({ width: 64, height: 64, layers: [{
    id: 'p', source: { kind: 'solid', colour: '#000000' },
    effects: [{ id: props.effect, params: props.params ?? {} }] }] });
  return v.ok ? [] : [`${d.id}: ${v.reason}`];
}

/** Faults of the effects a layer-stack's layers name: both effect
 * families are registered, then the stack's own check judges each. */
async function stackEffects(d, props) {
  const stack = await import(path.join(root,
    'packages/layer-stack/src/plan.ts'));
  for (const [file, fn] of Object.values(FX)) {
    (await import(path.join(root, 'packages', `${file}.ts`)))[fn]();
  }
  const out = [];
  for (const l of props.layers ?? []) {
    if (!l.effect) continue;
    const v = stack.checkStack({ width: 64, height: 64, layers: [{
      id: l.id, source: { kind: 'solid', colour: '#000000' },
      effects: [{ id: l.effect }] }] });
    if (!v.ok) out.push(`${d.id}: ${v.reason}`);
  }
  return out;
}

/** Faults of one stage mount; [] for a block with no stage rule. */
export async function stageFaults(d, props, inner, files, onFile) {
  const out = [];
  if (PICTURE_HOST.includes(d.id)) out.push(...pictures(d, inner, files));
  if (d.id === 'scene-events') out.push(...await events(d, props));
  if (d.id === 'scene-variables') {
    out.push(...await variables(d, props, inner));
  }
  if (FX[d.id]) out.push(...await effect(d, props));
  if (d.id === 'layer-stack') out.push(...await stackEffects(d, props));
  if (d.id === 'cursor-piece') out.push(...await cursorFaults(d, props));
  if (d.id === 'fx-piece') out.push(...fxPieceFaults(d, props, inner, files));
  out.push(...scrollFaults(d, props, inner));
  out.push(...sectionFaults(d, inner, files, onFile));
  out.push(...fxFaults(d, props, inner, files));
  return out;
}
