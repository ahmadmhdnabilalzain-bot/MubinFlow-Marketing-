// Wavefront OBJ and MTL text for a mesh, so Blender (or any viewer)
// opens it. One group per material; colours come from the palette.
import type { Mesh } from "./mesh";

export type Material = {
  color: [number, number, number]; metallic?: number; rough?: number;
  /** Glows by itself: engines, windows. */
  emit?: number;
};
export type Palette = Record<string, Material>;

export function toObj(m: Mesh, name: string): string {
  const out = [`# ${name}`, `mtllib ${name}.mtl`, `o ${name}`];
  for (const v of m.verts) {
    out.push(`v ${v.map((n) => +n.toFixed(5)).join(" ")}`);
  }
  const mats = [...new Set(m.faces.map((f) => f.mat))];
  for (const mat of mats) {
    out.push(`usemtl ${mat}`);
    for (const f of m.faces) {
      if (f.mat === mat) out.push(`f ${f.idx.map((i) => i + 1).join(" ")}`);
    }
  }
  return out.join("\n") + "\n";
}

export function toMtl(p: Palette): string {
  const out: string[] = [];
  for (const [name, m] of Object.entries(p)) {
    const [r, g, b] = m.color;
    out.push(`newmtl ${name}`, `Kd ${r} ${g} ${b}`,
      `Ks ${m.metallic ?? 0.2} ${m.metallic ?? 0.2} ${m.metallic ?? 0.2}`,
      `Ns ${Math.round((1 - (m.rough ?? 0.6)) * 400)}`);
    if (m.emit) out.push(`Ke ${r * m.emit} ${g * m.emit} ${b * m.emit}`);
    out.push("");
  }
  return out.join("\n");
}
