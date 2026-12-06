// The "studio" environment: soft panels on a dome, shared by both
// engines (a Blender emitter mesh each; a PMREM scene in Three.js).
import type { Shot } from "./schema";
import { rigFor } from "./rigs";

export interface Panel {
  position: [number, number, number];
  size: [number, number];
  radiance: number;
  color: string;
}
export interface Environment {
  ambient: string;
  ambientStrength: number;
  panels: Panel[];
}

export function environmentFor(shot: Shot): Environment {
  const e = shot.environment;
  const extra = shot.lighting ? rigFor(shot.lighting).panels : [];
  if (e.kind === "color") {
    return { ambient: e.color, ambientStrength: e.intensity,
      panels: extra };
  }
  const k = e.intensity;
  const p = (position: [number, number, number], size: [number, number],
    radiance: number, color = "#ffffff"): Panel =>
    ({ position, size, radiance: radiance * k, color });
  return {
    ambient: e.color,
    ambientStrength: 0.15 * k,
    panels: [
      p([0, 130, 0], [110, 110], 3),
      p([-120, 70, 30], [70, 130], 1.6, "#fff2e0"),
      p([110, 45, -40], [18, 110], 4, "#e8f0ff"),
      p([0, 45, 140], [160, 70], 0.5),
      ...extra,
    ],
  };
}
