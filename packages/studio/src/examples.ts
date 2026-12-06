// Worked examples of the scene-level kinds, as compositions that must
// validate: the catalogue prints them and refuses to write if one does
// not, and tests render and check them.
import type { JoinDef } from './join';
import type { MoveDef } from './camera';
import type { FinishDef } from './finish';

const FRAMES = 240;

const base = (clips: object[], extra: object) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: FRAMES },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: [{ id: 'f', lang: 'en', weight: 700, file: 'f.woff2' },
    { id: 'g', lang: 'ar', weight: 700, file: 'g.woff2' }],
  sources: [],
  tracks: [{ id: 'main', clips }],
  ...extra,
});

const glow = (id: string, from: number, to: number) =>
  ({ id, component: 'glow', from, to, props: {} });

/** The join as one entry of a composition's `joins`. */
export function joinEntry(def: JoinDef) {
  const e = def.meta.example;
  return { id: 'example', kind: def.meta.id, out: 'clip-a', in: 'clip-b',
    at: e.at, frames: e.frames, props: e.props };
}

export function joinExample(def: JoinDef): unknown {
  const e = def.meta.example;
  return base([glow('clip-a', 0, e.at + e.frames - 1),
    glow('clip-b', e.at, FRAMES - 1)], { joins: [joinEntry(def)] });
}

export function moveEntry(def: MoveDef) {
  const e = def.meta.example;
  return { id: 'example', kind: def.meta.id, from: e.from, to: e.to,
    props: e.props };
}

export function moveExample(def: MoveDef): unknown {
  return base([glow('clip-a', 0, FRAMES - 1)],
    { camera: { moves: [moveEntry(def)] } });
}

export function finishEntry(def: FinishDef) {
  const e = def.meta.example;
  return { id: 'example', kind: def.meta.id,
    ...(e.from !== undefined ? { from: e.from } : {}),
    ...(e.to !== undefined ? { to: e.to } : {}), props: e.props };
}

export function finishExample(def: FinishDef): unknown {
  return base([glow('clip-a', 0, FRAMES - 1)],
    { finish: [finishEntry(def)] });
}
