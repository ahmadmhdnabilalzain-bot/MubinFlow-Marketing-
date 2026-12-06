// Sets: a curved backdrop as a mesh with a graded colour, and the
// tabletop materials. Procedural, shared by both engines.
import type { Material, SetInput } from "./schema";
import type { Mesh } from "./shapes";

export interface Backdrop {
  mesh: Mesh;
  /** Vertex colours are the whole look (an emissive horizon). */
  unlit: boolean;
  material: Material;
}

const hexRgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => v + (b[i]! - v) * t);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Floor, a quarter-round curve, then a wall; colours graded along it. */
export function curvedBackdrop(o: {
  y: number; radius: number; back: number; height: number; width: number;
  stops: [number, string][]; floor?: boolean;
}): Mesh {
  const prof: { z: number; y: number; nz: number; ny: number; s: number }[] =
    [];
  const near = 260;
  const cz = -o.back + o.radius;
  if (o.floor !== false) prof.push({ z: near, y: o.y, nz: 0, ny: 1, s: 0 });
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * Math.PI / 2;
    prof.push({ z: cz - o.radius * Math.sin(a), y: o.y + o.radius
      - o.radius * Math.cos(a), nz: Math.sin(a), ny: Math.cos(a), s: 0 });
  }
  prof.push({ z: -o.back, y: o.y + o.radius + o.height, nz: 1, ny: 0, s: 0 });
  const total = prof.length;
  const stops = o.stops.map(([at, c]) => ({ at, c: hexRgb(c) }));
  const colour = (y: number) => {
    const t = ((y - o.y) / (o.radius + o.height)) ** 0.55;
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1]!.at) i++;
    const a = stops[i]!, b = stops[i + 1]!;
    return mix(a.c, b.c, smooth(Math.min(1, Math.max(0,
      (t - a.at) / (b.at - a.at)))));
  };
  const m: Mesh = { positions: [], normals: [], uvs: [], indices: [],
    groups: [], colors: [] };
  const w = o.width / 2;
  for (const p of prof) for (const x of [-w, w]) {
    m.positions.push(x, p.y, p.z);
    m.normals.push(0, p.ny, p.nz);
    m.uvs.push(x / 100, p.z / 100);
    m.colors!.push(...colour(p.y));
  }
  for (let i = 0; i + 1 < total; i++) {
    const a = i * 2, b = a + 2;
    m.indices.push(a, a + 1, b, a + 1, b + 1, b);
  }
  m.groups.push({ start: 0, count: m.indices.length, part: 0 });
  return m;
}

const PRESETS: Record<string, Material> = {
  paper: { colorJitter: 0,
    baseColor: "#d9d4c8", roughness: 0.9, metallic: 0, clearcoat: 0,
    clearcoatRoughness: 0.1, bumpStrength: 0.22, bumpScale: 0.12,
    roughnessVariation: 0.05, colorVariation: 0.05, variationScale: 14,
    mirror: 0 },
  stone: { colorJitter: 0,
    baseColor: "#8d8a85", roughness: 0.55, metallic: 0, clearcoat: 0.1,
    clearcoatRoughness: 0.4, bumpStrength: 0.3, bumpScale: 0.25,
    roughnessVariation: 0.3, colorVariation: 0.16, variationScale: 9,
    mirror: 0 },
  darkGloss: { colorJitter: 0,
    baseColor: "#0d0e11", roughness: 0.13, metallic: 0,
    clearcoat: 0.3, clearcoatRoughness: 0.08, bumpStrength: 0.05,
    bumpScale: 0.1, roughnessVariation: 0.07, colorVariation: 0.03,
    variationScale: 18, mirror: 0.9 },
};

export function backdropFor(s: SetInput | undefined, floorY: number):
Backdrop | undefined {
  if (!s) return undefined;
  if (s.kind === "tabletop") return undefined;
  const base = { ...PRESETS.paper! };
  if (s.kind === "seamless") {
    return { unlit: false, material: { ...base, baseColor: "#ffffff",
      roughness: s.roughness, bumpStrength: 0.1 },
    mesh: curvedBackdrop({ y: s.y, radius: s.radius, back: s.backDistance,
      height: s.height, width: s.width,
      stops: [[0, s.color], [1, s.colorTop ?? s.color]] }) };
  }
  return { unlit: true, material: base, mesh: curvedBackdrop({ y: s.y,
    radius: 90, back: s.backDistance, height: 400, width: 1800, floor: false,
    stops: [[0, s.floor], [(s.horizonHeight / 490) ** 0.55, s.horizon],
      [(6 * s.horizonHeight / 490) ** 0.55, "#050608"], [1, "#020203"]] }) };
}

/** The tabletop (and the floor of a set) as a surface material. */
export function surfaceMaterial(s: SetInput): Material | undefined {
  if (s.kind === "tabletop") {
    return { ...PRESETS[s.material]!,
      ...(s.color ? { baseColor: s.color } : {}) };
  }
  if (s.kind === "void") return { ...PRESETS.darkGloss!,
    baseColor: s.floor, roughness: 0.16 };
  return undefined;
}
