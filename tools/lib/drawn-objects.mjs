// No agent places a picture drawn by code (5ad, 4sf, 4tn, 5bc, 5bd):
// no object, liquid, smoke, sky, land, light pattern or background. It
// is a generated picture or film, the client's own material, a supplied
// 3D model, or a plain ground. Code may light, bend, grade or move a
// real picture, film or model, and set lettering, menu icons and real
// figures. This file is the one list of what is shut; the assembler,
// the pickers, the generator and the test read it.
import fs from 'node:fs';
import path from 'node:path';
import { DRAWN_CURSORS } from './own-pieces.mjs';

export const WHY = 'objects are never drawn in code, nor any picture or '
  + 'background: use a generated picture or film from the client\'s own '
  + 'idea, the client\'s own material or a supplied 3D model, or a plain '
  + 'ground';

const shader = (what) => `its shader draws ${what} from code alone and `
  + 'takes no picture, film or model';
const back = (what) => `code draws ${what} behind the words`;

/** Blocks no page may place, and what each one draws. */
export const DRAWN_BLOCKS = {
  'sdf-solid': 'it draws a 3D solid from maths',
  globe: 'it draws a globe and a map of a place in code',
  lanyard: 'it draws a badge on a rope in code',
  'strands-hair': 'it draws a furry dome in code',
  'mockup-still': 'its boxes, bags, phones and shirts are built from '
    + 'shapes, not photographed',
  'mockup-screen-clip': 'its device is built from shapes, not '
    + 'photographed',
  'env-scene': 'it builds a landscape or a world from code',
  'shader-aurora': shader('an aurora'),
  'shader-extra': shader('blobs, panels, dots and smoke'),
  'shader-fabric': shader('cloth'),
  'shader-light': shader('beams, flares and plumes of light'),
  'shader-lines': shader('line fields'),
  'shader-particles': shader('embers, stars and dust'),
  'shader-pattern': shader('patterns'),
  'shader-sky': shader('a sky'),
  'shader-solid': shader('crystals, paper and glass'),
  'shader-vortex': shader('a vortex or a tunnel'),
  'shader-water': shader('water, liquid metal, oil and ink'),
  'shader-waves': shader('waves and dunes'),
  'shader-author-loop': 'it has a model write a picture as a shader',
  'scene-sequence': 'it films shader looks drawn by code',
  'embed-target': 'it ships a shader that no rule makes take a picture',
  'bg-liquid': back('liquid'),
  'bg-retro': back('a screen, a radar or a grid'),
  'fluid-ink': back('ink in water'),
  electric: back('bolts of light'),
  'particle-form': 'it draws its letters out of particles',
  'glow-surfaces': 'it draws a light field and a glare band over a card',
  'shader-ripples': shader('water'),
};

const solid = 'it draws a solid object in a shader';
/** Worlds of env-scene a page may place: none. A sky, a coast and a
 * dune drawn by code are pictures drawn by code. */
export const LAND_WORLDS = [];

/** Values of a prop that draw an object, by block. */
export const DRAWN_VALUES = {
  'fx-piece': { prop: 'name', values: { blob: solid, glass: solid,
    sculpt: solid, orb: solid, star: solid,
    glow: 'it draws arches in a shader',
    beams: shader('beams of light'), mesh: shader('a colour mesh'),
    noise: shader('a noise field'), grain: shader('a grain field') } },
  'nav-fx': { prop: 'mode', values: {
    gooey: 'it draws liquid blobs behind the menu' } },
  'text-gl': { prop: 'mode', values: {
    assemble: 'it draws the words out of points' } },
  'cursor-piece': { prop: 'cursor', values: Object.fromEntries(
    DRAWN_CURSORS.map((c) => [c,
      'it draws an object, liquid or a creature in code'])) },
};
/** Effects over a real picture only: the mount must hold one. */
export const OVER_PICTURE = ['distort-feedback', 'stylise-picture'];
/** Cursors that only bend a real picture: the mount must hold one. */
const LENS_CURSORS = ['liquid-glass', 'liquid-glass-trail', 'shockwave'];
/** Pieces that hang pictures: without them the shader draws scenery. */
const CARD_PIECES = ['tunnel', 'helix', 'tilt'];

export const blockReason = (id) => (DRAWN_BLOCKS[id]
  ? `${id}: refused, ${DRAWN_BLOCKS[id]}; ${WHY}` : null);

// props that are not an object are left to the block's schema to refuse
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v)
  ? v : {});
const propsOf = (m) => {
  try { return plain(JSON.parse(m.propsText || '{}')); } catch { return {}; }
};

/** An effect over nothing draws the picture itself. */
function underFaults(m, files, props) {
  if (!OVER_PICTURE.includes(m.id) && !(m.id === 'cursor-piece'
    && LENS_CURSORS.includes(props.cursor))) return [];
  const own = [...m.inner.matchAll(/<img\b[^>]*\ssrc=["']([^"']+)["']/gi)]
    .some((x) => files.includes(x[1]));
  return own ? [] : [`${m.id}: refused without a real picture under it, `
    + `an <img> of a file of the order in the mount; ${WHY}`];
}

function valueFaults(m, props) {
  const rule = DRAWN_VALUES[m.id];
  const v = rule && props[rule.prop];
  if (rule && Object.hasOwn(rule.values, v)) return [`${m.id}: `
    + `${rule.prop} "${v}" refused, ${rule.values[v]}; ${WHY}`];
  if (m.id === 'fx-piece' && CARD_PIECES.includes(v)
    && !/<img\b/i.test(m.inner)) return [`fx-piece: "${v}" needs the `
    + `order's own pictures in the mount; without them it draws its own `
    + `scenes; ${WHY}`];
  return [];
}

function layerFaults(m, props) {
  if (m.id !== 'layer-stack') return [];
  const layers = Array.isArray(props.layers) ? props.layers : [];
  return layers.filter((l) => l?.kind === 'scene')
    .map((l) => `layer-stack: scene layer "${l.id ?? '?'}" refused, it `
      + `is a world drawn in code; ${WHY}`);
}

/** Smoke ribbons are drawn smoke; fog and light over the order's own
 * model stay. */
const ribbonFaults = (m, props) => (m.id === 'atmos-hero'
  && props.ribbons === true ? ['atmos-hero: "ribbons" refused, they are '
    + `smoke drawn by code; ${WHY}`] : []);

/** Plain reasons for every mount that would draw an object. */
export function drawnFaults(mounts, ctx = {}) {
  return mounts.flatMap((m) => {
    const block = blockReason(m.id);
    if (block) return [block];
    const props = propsOf(m);
    return [...valueFaults(m, props), ...layerFaults(m, props),
      ...ribbonFaults(m, props), ...underFaults(m, ctx.files ?? [], props)];
  });
}
/** Shape classes and solid maths: what builds an object in code. A
 * flat plane (a screen, a floor, a full frame) is not one. */
export const SHAPE_CODE = new RegExp([
  String.raw`(?:Sphere|Box|Cylinder|Cone|Lathe|Torus|TorusKnot|`
    + String.raw`Icosahedron|Octahedron|Dodecahedron|Tetrahedron|`
    + String.raw`Capsule|Tube|RoundedBox)(?:Buffer)?Geometry\b`,
  String.raw`primitive_(?:cube|uv_sphere|ico_sphere|cylinder|cone|`
    + String.raw`torus|monkey)_add`,
  String.raw`\bsd(?:Box|Sphere|Torus|Cylinder|Capsule|Cone|Cap|Tor|`
    + String.raw`Oct|RoundBox|Star|Frame)\s*\(`,
].join('|'));

export const shapeHits = (source) => [...String(source).matchAll(
  new RegExp(SHAPE_CODE, 'g'))].map((m) => m[0]);

