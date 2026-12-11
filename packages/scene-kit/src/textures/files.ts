// Writes a texture set or a procedural model to a folder, so Blender
// and the viewers can open it.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { encodePng } from "./png";
import type { PbrSet } from "./pbr";
import type { Mesh } from "./proc/mesh";
import { toMtl, toObj, type Palette } from "./proc/obj";

export function writeMaps(dir: string, name: string, m: PbrSet):
Record<string, string> {
  mkdirSync(dir, { recursive: true });
  const out: Record<string, string> = {};
  for (const [k, r] of Object.entries(m)) {
    out[k] = path.resolve(dir, `${name}-${k}.png`);
    writeFileSync(out[k], encodePng(r));
  }
  return out;
}

export function writeModel(dir: string, name: string, m: Mesh,
  p: Palette): string {
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, `${name}.mtl`), toMtl(p));
  const file = path.resolve(dir, `${name}.obj`);
  writeFileSync(file, toObj(m, name));
  return file;
}
