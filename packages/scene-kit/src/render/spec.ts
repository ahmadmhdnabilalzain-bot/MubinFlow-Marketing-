// The scene spec: one JSON document that says what to render.
import type { V3 } from "./vec";
import type { ProductSpec } from "./product";

export type PassName = "beauty" | "depth" | "mask" | "normal";

export interface MaterialSpec {
  color: string; // "#rrggbb"
  metallic?: number;
  roughness?: number;
  emission?: number;
}

export interface Transform {
  position?: V3;
  rotationDeg?: V3;
  scale?: number;
}

/** One thing in the scene. Exactly one of model or product is set. */
export interface ObjectSpec {
  id: string;
  model?: string; // path to .glb .gltf .obj .stl .ply
  product?: ProductSpec;
  material?: MaterialSpec;
  transform?: Transform;
  /** Rests on the floor: its lowest point is moved to z = 0. */
  grounded?: boolean;
}

export type LightSpec =
  | { kind: "area"; position: V3; target?: V3; energy: number;
      size: number; color?: string }
  | { kind: "sun"; position: V3; target?: V3; energy: number;
      color?: string }
  | { kind: "point"; position: V3; energy: number; color?: string };

export interface PoseSpec {
  position: V3;
  lookAt: V3;
  label?: string;
}

export type ViewSpec =
  | { type: "pose"; pose: PoseSpec }
  | { type: "orbit"; count: number; radius?: number; elevationDeg: number;
      startDeg?: number; label?: string }
  | { type: "spiral"; count: number; radius?: number; fromDeg: number;
      toDeg: number; turns: number }
  | { type: "packshot"; preset?: PackshotPreset[] }
  /** Seeded random poses: the same seed always gives the same views. */
  | { type: "random"; count: number; seed: number;
      elevationDeg: [number, number]; distance?: [number, number] };

export type PackshotPreset = "front" | "back" | "left" | "right" | "top"
  | "three_quarter" | "low_angle" | "detail";

export interface CameraSpec {
  fovDeg?: number;
  views: ViewSpec[];
  /** Margin around the subject, 1 = touching the frame; default 1.25. */
  fit?: number;
  /** Depth of field: aperture f-stop, focus on the subject centre. */
  fstop?: number;
}

export interface SceneSpec {
  version: 1;
  name: string;
  canvas: { width: number; height: number };
  seed?: number;
  samples?: number;
  background?: { color: string } | { transparent: true }
    | { hdri: string; strength?: number };
  floor?: { color: string; shadowCatcher?: boolean } | false;
  objects: ObjectSpec[];
  lights?: LightSpec[] | "studio";
  camera: CameraSpec;
  passes?: PassName[];
}

export class SpecError extends Error {
  constructor(public readonly problems: string[]) {
    super("invalid scene spec: " + problems.join("; "));
  }
}
