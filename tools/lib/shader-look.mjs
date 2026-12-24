// What a shader may not draw (5ad, 4sf, 4tn, 5bc): a picture. It may
// light, bend or grade a picture, film or model that feeds it; it draws
// no liquid, smoke, sky, waves, pattern or solid of its own. A fragment
// shader must sample a texture and the sample must reach its colour.
// Code can tell only that and the plain solids (a distance function, a
// ray marched or intersected, a shaded ball); the built frame is looked
// at for the rest (what the texture holds, a sample scaled to nothing).

export const stripGlsl = (s) => String(s)
  .replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');

/** Every name declared as a vec3 (a point or a ray in space). */
const vec3s = (s) => new Set(
  [...s.matchAll(/\bvec3\s+([A-Za-z_]\w*)/g)].map((m) => m[1]));

function sphereFrom(s, names) {
  const hits = s.matchAll(/\blength\s*\(\s*([A-Za-z_]\w*)[^()]*\)\s*-/g);
  return [...hits].some((m) => names.has(m[1]));
}

function rayMarch(s, names) {
  if (!/\bfor\s*\(|\bwhile\s*\(/.test(s)) return false;
  const step = /\b([A-Za-z_]\w*)\s*\+\s*([A-Za-z_]\w*)\s*\*\s*[A-Za-z_]\w*/g;
  return [...s.matchAll(step)]
    .some((m) => names.has(m[1]) && names.has(m[2]));
}

const BOX = /max\s*\(\s*(\w+)\.x\s*,\s*max\s*\(\s*\1\.y\s*,\s*\1\.z/;
const BALL = new RegExp(String.raw`sqrt\s*\(\s*[\w.]+(\s*\*\s*[\w.]+)?`
  + String.raw`\s*-\s*dot\s*\(\s*(\w+)\s*,\s*\2\s*\)`);

const RULES = [
  ['a distance function of a solid (sd...)', (s) => /\bsd[a-z_]\w*\s*\(/i
    .test(s)],
  ['a sphere built from its distance', (s, n) => sphereFrom(s, n)],
  ['a box built from its distance', (s) => BOX.test(s)],
  ['a ball shaded from its own height', (s) => BALL.test(s)],
  ['a ray marched through a scene of solids', rayMarch],
  ['a ray hitting a solid (intersection)', (s) =>
    /\b(intersect|hit)(Sphere|Box|Cylinder|Ball|Cup|Solid)\w*\s*\(/i.test(s)],
];

const SAMPLE = /\btexture(2D|Cube|Lod|Grad|Proj)?\s*\(|\btexelFetch\s*\(/;
const OUT = /\bout\s+(?:(?:lowp|mediump|highp)\s+)?vec4\s+(\w+)/g;
const SET = /\b(\w+)(?:\.[xyzwrgba]+)?\s*[-+*\/]?=(?!=)\s*([^;]*);/g;
const FN = /\b(?:float|vec[234]|mat[234])\s+(\w+)\s*\([^)]*\)\s*\{/g;

/** The body of the function whose brace opens just before `from`. */
function bodyOf(s, from) {
  let depth = 1, i = from;
  while (i < s.length && depth) {
    depth += { '{': 1, '}': -1 }[s[i]] ?? 0;
    i += 1;
  }
  return s.slice(from, i);
}

const uses = (text, names) => [...names].some((n) =>
  new RegExp(String.raw`\b${n}\b`).test(text));

/** True for a fragment shader whose colour comes from no texture: the
 * samples are followed through helpers and assignments to the output. */
function ownPicture(s) {
  const outs = ['gl_FragColor', 'gl_FragData',
    ...[...s.matchAll(OUT)].map((m) => m[1])];
  // a line patched into a real material (no main) is not a whole shader
  if (!/\bvoid\s+main\s*\(/.test(s) || !uses(s, outs)) return false;
  const fed = new Set([...s.matchAll(FN)].filter((m) =>
    SAMPLE.test(bodyOf(s, m.index + m[0].length))).map((m) => m[1]));
  const takes = (expr) => SAMPLE.test(expr) || uses(expr, fed);
  const sets = [...s.matchAll(SET)];
  for (let grew = true; grew;) {
    grew = false;
    for (const [, name, expr] of sets) {
      if (!fed.has(name) && takes(expr)) grew = Boolean(fed.add(name));
    }
  }
  return !outs.some((o) => fed.has(o));
}

/** Plain words for each thing the shader source draws itself. */
export function shaderFaults(source) {
  const s = stripGlsl(source);
  const names = vec3s(s);
  const solids = RULES.filter(([, test]) => test(s, names))
    .map(([what]) => what);
  return ownPicture(s) ? [...solids, 'its whole picture from code: no '
    + 'picture, film or model feeds its colour'] : solids;
}
