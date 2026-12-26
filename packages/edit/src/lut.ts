// A look as a table: a .cube 3D LUT written from a grade, and the
// filter that applies a .cube file to a picture (optionally mixed
// with the original, and leaving skin-coloured pixels alone).
import fs from "node:fs";
import { channelCurve, type Grade } from "./grade";

const SIZE = 17;

/** Writes `grade` as a 17-point .cube 3D LUT (red varies fastest). */
export function writeCube(file: string, g: Grade, title = "look"): void {
  const c = ([0, 1, 2] as const).map((i) => channelCurve(g, i));
  const rows: string[] = [];
  for (let b = 0; b < SIZE; b++) {
    for (let gr = 0; gr < SIZE; gr++) {
      for (let r = 0; r < SIZE; r++) {
        const v = [r, gr, b].map((x, i) =>
          (c[i] as (n: number) => number)(x / (SIZE - 1)).toFixed(6));
        rows.push(v.join(" "));
      }
    }
  }
  fs.writeFileSync(file, `TITLE "${title}"\nLUT_3D_SIZE ${SIZE}\n`
    + `${rows.join("\n")}\n`);
}

/** The skin mask, as a filter graph fragment: white where the colour
 * is skin-like (chroma box), grown and feathered. Input is labelled `in`. */
const SKIN = "format=yuv444p,geq=lum='if(between(cb(X,Y),97,126)*"
  + "between(cr(X,Y),136,172)*gt(lum(X,Y),40),255,0)':cb=128:cr=128,"
  // grown first, so the soft edge falls outside the skin, not across it
  + "dilation,dilation,dilation,dilation,gblur=sigma=4,format=gbrp";

/** The graph that applies the look to `[in]` and gives `[out]`.
 * `strength` below 1 mixes the original back in; with `protectSkin`
 * the skin-coloured pixels keep their original colour. */
export function lookGraph(o: { lut: string; strength: number;
  protectSkin: boolean }, from = "in", to = "out"): string {
  const lut = `lut3d=file='${o.lut.replace(/'/g, "")}':interp=tetrahedral`;
  const mixed = o.strength < 1;
  const names = ["g", ...(mixed ? ["a"] : []),
    ...(o.protectSkin ? ["b", "m"] : [])];
  const split = `[${from}]split=${names.length}${names.map((n) =>
    `[${n}0]`).join("")}`;
  const parts = [split, `[g0]format=rgb24,${lut},format=gbrp[g1]`];
  if (mixed) {
    parts.push("[a0]format=gbrp[a1]", `[g1][a1]blend=all_expr='A*`
      + `${o.strength}+B*${(1 - o.strength).toFixed(4)}'[g2]`);
  } else parts.push("[g1]null[g2]");
  if (o.protectSkin) {
    parts.push(`[m0]${SKIN}[m1]`, "[b0]format=gbrp[b1]",
      `[g2][b1][m1]maskedmerge[${to}]`);
  } else parts.push(`[g2]null[${to}]`);
  return parts.join(";");
}
