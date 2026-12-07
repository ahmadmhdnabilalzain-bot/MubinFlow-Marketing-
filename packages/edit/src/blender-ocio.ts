// The look table in Blender's compositor goes through OpenColorIO: a
// copy of Blender's own configuration with one more colour space,
// "MubinLook", whose transform is the look's .cube file. The copy is
// per job, in the work folder; Blender is pointed at it by OCIO.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { Timeline } from "./timeline";

const SPACE = (lut: string) => `  - !<ColorSpace>
    name: MubinLook
    family: Mubin
    equalitygroup: ""
    bitdepth: 32f
    description: The look table, applied to sRGB-encoded values
    isdata: false
    encoding: sdr-video
    from_scene_reference: !<GroupTransform>
      children:
        - !<ColorSpaceTransform> {src: ACES2065-1, dst: sRGB}
        - !<FileTransform> {src: "${lut}", interpolation: tetrahedral}
    to_scene_reference: !<ColorSpaceTransform> {src: sRGB, dst: ACES2065-1}

`;

/** The environment for Blender: `OCIO` where the film has a look. */
export function writeOcio(py: string, t: Timeline, work: string):
Record<string, string> {
  if (!t.look) return {};
  const data = execFileSync(py, ["-I", "-c", "import bpy;print(bpy.utils."
    + "system_resource('DATAFILES'))"], { encoding: "utf8" }).trim();
  const src = path.join(data, "colormanagement");
  const dir = path.join(work, "ocio");
  fs.mkdirSync(dir, { recursive: true });
  for (const n of ["icc", "luts", "filmic"]) {
    const to = path.join(dir, n);
    if (!fs.existsSync(to)) fs.symlinkSync(path.join(src, n), to);
  }
  const txt = fs.readFileSync(path.join(src, "config.ocio"), "utf8");
  const at = txt.indexOf("\nlooks:");
  if (at < 0) throw new Error("Blender's OCIO config has no looks block");
  const lut = path.resolve(t.look.lut).replace(/"/g, "");
  const cfg = path.join(dir, "config.ocio");
  fs.writeFileSync(cfg, `${txt.slice(0, at)}\n${SPACE(lut)}${txt.slice(at)}`);
  return { OCIO: cfg };
}
