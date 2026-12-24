// What a shader may not draw (5ad, 4sf, 4tn): a solid thing made from
// maths. Code can only tell the plain cases (a distance function, a ray
// marched or intersected, a shaded ball); the finished frame is looked
// at for the rest. A flat rounded mask over a vec2 stays.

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

/** Plain words for each solid the shader source draws. */
export function shaderFaults(source) {
  const s = stripGlsl(source);
  const names = vec3s(s);
  return RULES.filter(([, test]) => test(s, names)).map(([what]) => what);
}
