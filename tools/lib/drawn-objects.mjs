// No agent places an object, a liquid, a smoke or a scene drawn in code
// (5ad, 4sf, 4tn, 5bc). A thing a visitor would name is a generated
// picture or film, the client's own picture, or a generated, scanned or
// supplied 3D model. Light, colour, grain and particles may stay, and a
// shader may light, bend or grade a real picture. This file is the one
// list of what is shut; the assembler, the pickers and the tests read it.
import { DRAWN_CURSORS, DRAWN_SHADERS } from './own-pieces.mjs';

export const WHY = 'objects are never drawn in code: ask the picture '
  + 'seat for a generated picture or film, or use the client\'s own '
  + 'picture or a supplied 3D model';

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
  'bg-liquid': 'it draws liquid metal in a shader',
  'fluid-ink': 'it draws flowing liquid in a shader',
  'env-scene': 'it draws a whole world in code',
  'shader-water': 'it draws water in a shader',
  'shader-sky': 'it draws a sky and a horizon in a shader',
  'shader-solid': 'it draws solid things in a shader',
};

const solid = 'it draws a solid object in a shader';
/** A shader named by DRAWN_SHADERS, with its reason. */
function shaders(...ids) {
  return Object.fromEntries(ids.filter((id) => DRAWN_SHADERS.includes(id))
    .map((id) => [id, 'it draws a liquid, smoke or landscape itself']));
}

/** Values of a prop that draw an object, by block. */
export const DRAWN_VALUES = {
  'shader-extra': { prop: 'shader', values: shaders('melt-metaballs',
    'facet-gem-smoke') },
  'shader-light': { prop: 'shader', values: shaders('ember-plume') },
  'shader-waves': { prop: 'shader', values: shaders('swell-layers',
    'dune-bands') },
  'fx-piece': { prop: 'name', values: { blob: solid, glass: solid,
    sculpt: solid, orb: solid, star: solid,
    glow: 'it draws arches in a shader' } },
  'cursor-piece': { prop: 'cursor', values: Object.fromEntries(
    DRAWN_CURSORS.map((c) => [c,
      'it draws an object or a creature in code'])) },
};
/** Ripples are light over a real picture only: the mount must hold one. */
export const OVER_PICTURE = ['shader-ripples'];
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

/** A path is a symbol drawn in particles; only words are lettering. */
const pathFaults = (props) => (String(props.path ?? '').trim()
  ? [`particle-form: "path" refused, it draws a symbol in code; ${WHY}`]
  : []);

/** A light effect over nothing draws the scene itself. */
function underFaults(m, files) {
  if (!OVER_PICTURE.includes(m.id)) return [];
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
      + `draws a scene in code; ${WHY}`);
}

/** Plain reasons for every mount that would draw a thing. */
export function drawnFaults(mounts, ctx = {}) {
  return mounts.flatMap((m) => {
    const block = blockReason(m.id);
    if (block) return [block];
    const props = propsOf(m);
    return [...valueFaults(m, props), ...layerFaults(m, props),
      ...underFaults(m, ctx.files ?? []),
      ...(m.id === 'particle-form' ? pathFaults(props) : [])];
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

