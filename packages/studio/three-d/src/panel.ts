// A panel: a slab with rounded corners and a bevel. Part 0 is the
// picture face (its uvs cover the face), part 1 the rim and back.
import type { Material, Model } from "./schema";
import type { Mesh } from "./shapes";

type PanelModel = Extract<Model, { kind: "panel" }>;

/** Outline of a rounded rectangle, counter-clockwise, with outward
 * normals; `inset` pulls it inwards. */
function outline(w: number, h: number, r: number, inset: number) {
  const pts: { x: number; y: number; nx: number; ny: number }[] = [];
  const rr = Math.max(1e-3, r - inset), n = 10;
  const hx = w / 2 - inset - rr, hy = h / 2 - inset - rr;
  const corners: [number, number, number][] = [[hx, hy, 0], [-hx, hy, 1],
    [-hx, -hy, 2], [hx, -hy, 3]];
  for (const [cx, cy, q] of corners) {
    for (let k = 0; k <= n; k++) {
      const a = (q + k / n) * Math.PI / 2;
      pts.push({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a),
        nx: Math.cos(a), ny: Math.sin(a) });
    }
  }
  return pts;
}

type Prof = [number, number, number, number][];

/** Cross-section of the rim, front edge to back edge: inset from the
 * outline, z, outward share of the normal, z share of the normal. */
function rimProfile(b: number, z: number): Prof {
  const prof: Prof = [[b, z, 0, 1]];
  for (let k = 1; k <= 5; k++) {
    const a = (k / 5) * Math.PI / 2;
    prof.push([b - b * Math.sin(a), z - b + b * Math.cos(a), Math.sin(a),
      Math.cos(a)]);
  }
  for (let k = 0; k <= 5; k++) {
    const a = Math.PI / 2 - (k / 5) * Math.PI / 2;
    prof.push([b - b * Math.sin(a), -z + b - b * Math.cos(a), Math.sin(a),
      -Math.cos(a)]);
  }
  return prof;
}

export function panelMesh(m: PanelModel): Mesh {
  const mesh: Mesh = { positions: [], normals: [], uvs: [], indices: [],
    groups: [] };
  const b = Math.min(m.bevel, m.depth / 2 - 1e-3, m.corner * 0.9 || 1);
  const z = m.depth / 2;
  const prof = rimProfile(b, z);
  const centre = (zz: number, nz: number) => {
    mesh.positions.push(0, 0, zz);
    mesh.normals.push(0, 0, nz);
    mesh.uvs.push(0.5, 0.5);
  };
  centre(z, 1);
  const count = outline(m.width, m.height, m.corner, 0).length;
  const fw = m.width - 2 * b, fh = m.height - 2 * b;
  for (const [inn, zz, no, nz] of prof) {
    for (const p of outline(m.width, m.height, m.corner, inn)) {
      mesh.positions.push(p.x, p.y, zz);
      const l = Math.hypot(p.nx * no, p.ny * no, nz) || 1;
      mesh.normals.push(p.nx * no / l, p.ny * no / l, nz / l);
      mesh.uvs.push(0.5 + p.x / fw, 0.5 + p.y / fh);
    }
  }
  centre(-z, -1);
  const idx = panelIndices(prof.length, count);
  for (const part of [0, 1]) {
    mesh.groups.push({ start: mesh.indices.length, count: idx[part]!.length,
      part });
    mesh.indices.push(...idx[part]!);
  }
  return mesh;
}

/** Triangles: [0] the picture face (a fan), [1] rim and back. */
function panelIndices(rows: number, count: number): number[][] {
  const idx: number[][] = [[], []];
  for (let i = 0; i < count; i++) {
    idx[0]!.push(0, 1 + i, 1 + (i + 1) % count);
  }
  for (let r = 0; r + 1 < rows; r++) {
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      const a = 1 + r * count + i, c = 1 + (r + 1) * count + i;
      idx[1]!.push(a, c, 1 + r * count + j, 1 + r * count + j, c,
        1 + (r + 1) * count + j);
    }
  }
  const back = 1 + (rows - 1) * count, bc = back + count;
  for (let i = 0; i < count; i++) {
    idx[1]!.push(bc, back + (i + 1) % count, back + i);
  }
  return idx;
}

/** Material presets: body (rim and back) and the picture face. */
export function panelParts(m: PanelModel, base: Material): {
  material: Material; texture?: string; glow?: number }[] {
  const z = { colorJitter: 0, mirror: 0,
    clearcoat: 0, clearcoatRoughness: 0.1, bumpStrength: 0,
    bumpScale: 0.15, roughnessVariation: 0, colorVariation: 0,
    variationScale: 6, metallic: 0, roughness: 0.5, baseColor: "#101216" };
  const finish = {
    glass: { ...z, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
      baseColor: "#0b0d10", roughnessVariation: 0.02 },
    plastic: { ...z, roughness: 0.42, clearcoat: 0.25,
      clearcoatRoughness: 0.3, baseColor: base.baseColor,
      bumpStrength: 0.08, bumpScale: 0.05, roughnessVariation: 0.06 },
    anodised: { ...z, roughness: 0.34, metallic: 1, baseColor: base.baseColor,
      bumpStrength: 0.12, bumpScale: 0.03, roughnessVariation: 0.1 },
  }[m.finish];
  const face = { ...finish, baseColor: "#ffffff", roughness: 0.06,
    metallic: 0, clearcoat: 1, clearcoatRoughness: 0.03,
    bumpStrength: 0, roughnessVariation: 0 };
  return [{ material: face, ...(m.image ? { texture: m.image } : {}),
    glow: m.glow }, { material: finish }];
}
