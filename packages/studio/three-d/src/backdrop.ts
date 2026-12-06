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

interface Row { z: number; y: number; nz: number; ny: number }

/** Profile of a sweep: floor, a quarter-round curve, then a wall. */
function sweepProfile(o: { y: number; radius: number; back: number;
  height: number; floor?: boolean }): Row[] {
  const prof: Row[] = [];
  const cz = -o.back + o.radius;
  if (o.floor !== false) prof.push({ z: 260, y: o.y, nz: 0, ny: 1 });
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * Math.PI / 2;
    prof.push({ z: cz - o.radius * Math.sin(a), y: o.y + o.radius
      - o.radius * Math.cos(a), nz: Math.sin(a), ny: Math.cos(a) });
  }
  prof.push({ z: -o.back, y: o.y + o.radius + o.height, nz: 1, ny: 0 });
  return prof;
}

/** Colour at a height, from stops given along the sweep's height. */
function gradient(stops: [number, string][], t: number): number[] {
  const s = stops.map(([at, c]) => ({ at, c: hexRgb(c) }));
  let i = 0;
  while (i < s.length - 2 && t > s[i + 1]!.at) i++;
  const a = s[i]!, c = s[i + 1]!;
  return mix(a.c, c.c, smooth(Math.min(1, Math.max(0,
    (t - a.at) / (c.at - a.at)))));
}

/** Floor, a quarter-round curve, then a wall; colours graded along it. */
export function curvedBackdrop(o: {
  y: number; radius: number; back: number; height: number; width: number;
  stops: [number, string][]; floor?: boolean;
}): Mesh {
  const prof = sweepProfile(o);
  const m: Mesh = { positions: [], normals: [], uvs: [], indices: [],
    groups: [], colors: [] };
  const w = o.width / 2;
  for (const p of prof) for (const x of [-w, w]) {
    m.positions.push(x, p.y, p.z);
    m.normals.push(0, p.ny, p.nz);
    m.uvs.push(x / 100, p.z / 100);
    const t = ((p.y - o.y) / (o.radius + o.height)) ** 0.55;
    m.colors!.push(...gradient(o.stops, t));
  }
  for (let i = 0; i + 1 < prof.length; i++) {
    const a = i * 2, c = a + 2;
    m.indices.push(a, a + 1, c, a + 1, c + 1, c);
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
