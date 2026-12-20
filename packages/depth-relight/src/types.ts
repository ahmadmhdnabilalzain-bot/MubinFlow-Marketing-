// Shared shapes. A depth map is a grey picture as numbers: 1 is near
// the camera, 0 is far. Pointer is -1..1 on each axis from the centre.
import type { MarketingRaster } from "@payroll/marketing-image-effects";

export type { MarketingRaster };
export type Colour = readonly [number, number, number];
export type Uv = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Pointer = { x: number; y: number };

export interface DepthMap {
  readonly width: number;
  readonly height: number;
  readonly data: Float32Array;
}

/** A light in picture space: x and y in 0..1 across the picture, z in
 * picture widths above the picture plane. */
export interface PointLight {
  kind: "point"; x: number; y: number; z: number;
  colour: Colour; intensity: number;
  /** Distance, in picture widths, at which the light is half spent. */
  radius: number;
}

/** Sun through a window: parallel rays from `angle` degrees (0 is from
 * the right, clockwise on screen) and `elevation` degrees above the
 * picture, thrown through `cols` by `rows` panes with bars between. */
export interface WindowLight {
  kind: "window"; angle: number; elevation: number;
  colour: Colour; intensity: number;
  cols: number; rows: number;
  /** Bar width as a share of one pane; 0 is an open wall. */
  bar: number;
}

export type Light = PointLight | WindowLight;

export interface Settings {
  /** Relief height of a full-near pixel, in picture widths. */
  heightScale?: number;
  /** Parallax travel at full pointer, as a share of the picture. */
  strength?: number;
  /** Depth that stays still under parallax. */
  focus?: number;
  /** Multiplies the slopes the normals are made from. */
  bump?: number;
  /** How far a shadow ray looks, in picture widths. */
  reach?: number;
  /** Softness of a shadow's edge. */
  soft?: number;
  ambient?: number;
}

export interface SceneOptions extends Settings {
  lights: readonly Light[];
  pointer?: Pointer;
}

export type Failure = { ok: false; code: string; message: string };
