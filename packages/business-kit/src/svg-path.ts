// Path commands as an SVG path string (cubic and quadratic kept).
import type { Cmd } from "./page-geom";

const f = (v: number): string => (Math.round(v * 100) / 100).toString();

export function opsPath(cmds: Cmd[]): string {
  return cmds.map((c) => {
    if (c.t === "Z") return "Z";
    if (c.t === "M" || c.t === "L") return `${c.t}${f(c.x)} ${f(c.y)}`;
    if (c.t === "Q") return `Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`;
    return `C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ` +
      `${f(c.x)} ${f(c.y)}`;
  }).join("");
}
