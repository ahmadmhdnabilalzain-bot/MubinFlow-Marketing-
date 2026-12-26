// Theatre.js project + one sheet object that holds every animated value.
// Core only in production; Studio is imported in dev with ?studio.
import { getProject, types as t } from '@theatre/core';

const v3 = (x, y, z) => t.compound({ x: t.number(x), y: t.number(y),
  z: t.number(z) });

// The path object's shape: names match the tracks written by author.js.
export const PATH_SHAPE = {
  pos: v3(0, 2, 10), aim: v3(0, 1, 0), fp: v3(0, 1, 0),
  fov: t.number(30), range: t.number(4), bokeh: t.number(2),
  env: t.number(0.9), t: t.number(0),
  keyC: t.compound({ r: t.number(1), g: t.number(1), b: t.number(1) }),
  lamp: t.number(0), keyI: t.number(2.4), keyAz: t.number(2.24),
  bgC: t.compound({ r: t.number(0.9), g: t.number(0.93), b: t.number(0.96) }),
};

// The reveal object: orbit coordinates plus a 0..1 settle blend.
export const REVEAL_SHAPE = {
  dolly: t.number(14), orbit: t.number(-1), elev: t.number(0.3),
  settle: t.number(0), glow: t.number(1.1), bokeh: t.number(4),
  range: t.number(2), copy: t.number(1), key: t.number(1),
};

export async function createRig({ url, shape, project = 'cap-camera',
  sheet = 'path', name = 'camera' }) {
  const state = await (await fetch(url)).json();
  const proj = getProject(project, { state });
  const obj = proj.sheet(sheet).object(name, shape);
  if (import.meta.env.DEV
    && new URLSearchParams(location.search).has('studio')) {
    (await import('@theatre/studio')).default.initialize();
  }
  await proj.ready;
  const seq = proj.sheet(sheet).sequence;
  return { proj, obj, seq,
    at: (position) => { seq.position = position; return obj.value; } };
}
