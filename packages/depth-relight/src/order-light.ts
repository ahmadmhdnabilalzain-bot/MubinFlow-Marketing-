// The light an order asks for, from the block's props: one light,
// a point, sun through a window, or a cone (tri). A pure function so
// the build's tests and the page adapter use the same answer.
import type { Colour, Light } from "./types";

export type LightProps = {
  light?: string; angle?: number; colour?: string;
  lightX?: number; lightY?: number;
};

/** "#rrggbb" as 0..1 channels; anything else is the warm default. */
export function colourOf(hex: string | undefined): Colour {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex ?? "");
  if (!m) return [1, 0.93, 0.8];
  return [parseInt(m[1]!, 16) / 255, parseInt(m[2]!, 16) / 255,
    parseInt(m[3]!, 16) / 255];
}

export function lightsOf(p: LightProps): Light[] {
  const colour = colourOf(p.colour);
  const x = p.lightX ?? 0.3, y = p.lightY ?? 0.25;
  if (p.light === "window") return [{ kind: "window", angle: 35,
    elevation: 40, colour, intensity: 1.3, cols: 3, rows: 2, bar: 0.18 }];
  if (p.light === "tri") return [{ kind: "tri", x, y, z: 0.5, aimX: 0.5,
    aimY: 0.55, angle: p.angle ?? 30, edge: 0.4, colour, intensity: 1.5,
    radius: 0.8 }];
  return [{ kind: "point", x, y, z: 0.45, colour, intensity: 1.2,
    radius: 0.6 }];
}
