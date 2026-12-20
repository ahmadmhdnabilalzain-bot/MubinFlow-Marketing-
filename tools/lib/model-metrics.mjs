// Measures of a model's mesh for the element library checks: how much
// of it is untouched primitives, how much detail it carries, and where
// it stands on the ground. Pure functions over `readParts` output.
const key = (p) => p.map((v) => Math.round(v * 1e5)).join(',');
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l]; };

export function bounds(positions) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity,
    -Infinity];
  for (const p of positions) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]);
  }
  return { lo, hi };
}

/** Which untouched primitive explains every normal of the part, or
 * null: a box (axis normals only), a sphere (normals leave the centre),
 * or a cylinder or cone (radial normals and axis caps). */
export function primitiveOf(part, tol = 0.06) {
  const n = part.normals;
  if (n.length === 0) return null;
  const { lo, hi } = bounds(part.positions);
  const c = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2);
  const all = (f) => n.every((q, i) => f(q, part.positions[i]));
  const axis = (q) => q.some((v) => Math.abs(Math.abs(v) - 1) < tol);
  if (all(axis)) return 'box';
  if (all((q, p) => dot(q, norm(sub(p, c))) > 1 - tol)) return 'sphere';
  for (let a = 0; a < 3; a++) {
    const ok = all((q, p) => {
      if (Math.abs(Math.abs(q[a]) - 1) < tol) return true;
      const r = sub(p, c); r[a] = 0;
      const radial = norm(r);
      const side = Math.hypot(...q.map((v, i) => (i === a ? 0 : v)));
      return side > 0.2 && dot(norm(q.map((v, i) => (i === a ? 0 : v))),
        radial) > 1 - tol;
    });
    if (ok) return 'cylinder';
  }
  return null;
}

/** The measures of a whole model. */
export function measures(parts) {
  const all = parts.flatMap((p) => p.positions);
  const welded = new Set(all.map(key));
  const tris = parts.reduce((s, p) => s + p.triangles.length, 0);
  const bins = new Set();
  let primTris = 0;
  for (const p of parts) {
    for (const q of p.normals) bins.add(q.map((v) => Math.round(v * 12))
      .join(','));
    if (primitiveOf(p)) primTris += p.triangles.length;
  }
  return { parts: parts.length, triangles: tris, vertices: welded.size,
    normalBins: bins.size, primitiveShare: tris ? primTris / tris : 0 };
}

/** Ground contact. The base is the widest part resting on the lowest
 * point of the model; the object is everything else, and its lowest
 * vertex must touch the base top. A part whose box is clear of every
 * other part floats. Distances are metres; the tolerance is 1% of the
 * height, and at least 2 mm. */
export function groundReport(parts) {
  const boxes = parts.map((p) => bounds(p.positions));
  const lo = Math.min(...boxes.map((b) => b.lo[1]));
  const hi = Math.max(...boxes.map((b) => b.hi[1]));
  const tol = Math.max(0.002, 0.01 * (hi - lo));
  const foot = (b) => (b.hi[0] - b.lo[0]) * (b.hi[2] - b.lo[2]);
  const rest = boxes.map((b, i) => [b, i]).filter(([b]) =>
    b.lo[1] <= lo + tol).sort((a, b) => foot(b[0]) - foot(a[0]));
  const [baseBox, baseAt] = rest[0];
  const separate = baseBox.hi[1] < lo + 0.5 * (hi - lo);
  const objects = boxes.filter((_, i) => !separate || i !== baseAt);
  const floor = separate ? baseBox.hi[1] : lo;
  const lowest = Math.min(...objects.map((b) => b.lo[1]));
  const reach = (a, b) => [0, 1, 2].every((i) => a.lo[i] <= b.hi[i] + tol
    && b.lo[i] <= a.hi[i] + tol);
  const seen = new Set([baseAt]), todo = [baseAt];
  while (todo.length) {
    const at = todo.pop();
    boxes.forEach((b, i) => {
      if (!seen.has(i) && reach(boxes[at], b)) { seen.add(i); todo.push(i); }
    });
  }
  return { tolerance: tol, separateBase: separate,
    gap: Math.max(0, lowest - floor), sunk: Math.max(0, floor - lowest),
    origin: Math.abs(lo), floating: boxes.map((_, i) => i)
      .filter((i) => !seen.has(i)) };
}
