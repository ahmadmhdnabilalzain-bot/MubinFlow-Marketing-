// Ready-made jobs: a turntable and a packshot set for one subject.
import type { ObjectSpec, PackshotPreset, PassName, SceneSpec } from "./spec";

export interface SetOptions {
  object: ObjectSpec;
  name?: string;
  width?: number;
  height?: number;
  samples?: number;
  background?: SceneSpec["background"];
  floor?: SceneSpec["floor"];
  passes?: PassName[];
  elevationDeg?: number;
  fovDeg?: number;
}

const base = (o: SetOptions, name: string): Omit<SceneSpec, "camera"> => ({
  version: 1, name: o.name ?? name,
  canvas: { width: o.width ?? 640, height: o.height ?? 640 },
  samples: o.samples ?? 48,
  background: o.background ?? { color: "#f4f4f4" },
  floor: o.floor ?? { color: "#f4f4f4", shadowCatcher: false },
  objects: [o.object], lights: "studio", passes: o.passes ?? ["beauty"],
});

/** `frames` views around the subject at one height: a 360 degree spin. */
export function turntable(o: SetOptions, frames = 36): SceneSpec {
  return { ...base(o, "turntable"), camera: { fovDeg: o.fovDeg ?? 30,
    views: [{ type: "orbit", count: frames,
      elevationDeg: o.elevationDeg ?? 15, label: "turn" }] } };
}

/** The usual product angles; every one with depth and masks if asked. */
export function packshotSet(o: SetOptions, angles?: PackshotPreset[]):
  SceneSpec {
  return { ...base(o, "packshot"), camera: { fovDeg: o.fovDeg ?? 30,
    views: [angles ? { type: "packshot", preset: angles }
      : { type: "packshot" }] } };
}
