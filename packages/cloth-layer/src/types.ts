// Shared shapes for the cloth layer. A sheet is a grid of points that
// hang under gravity; the picture is mapped onto it by UV.
import type { MarketingRaster } from "@payroll/marketing-image-effects";

export type { MarketingRaster };

export type Vec3 = readonly [number, number, number];

/** Where the sheet is held: the corners, the top edge, both edges,
 * or a list of grid points ([col, row]). */
export type PinSpec = "corners" | "top" | "sides" | "none"
  | { points: readonly (readonly [number, number])[] };

export interface ClothOptions {
  cols: number;
  rows: number;
  /** Sheet size in layer units (the canvas is width by height). */
  width: number;
  height: number;
  pins?: PinSpec;
  /** Downward pull, units per second squared. */
  gravity?: number;
  /** Steady wind: force along x and z, plus a gust that varies. */
  wind?: { x: number; z: number; gust?: number; pace?: number };
  /** 0..1: how far the held points are drawn in, so the sheet sags. */
  slack?: number;
  /** 0..1 speed kept each step. */
  damping?: number;
  /** Constraint passes per step. */
  iterations?: number;
}

export interface Cloth {
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  /** Points, x y z per point, row by row. */
  readonly pos: Float32Array;
  readonly prev: Float32Array;
  readonly pinned: Uint8Array;
  readonly home: Float32Array;
  gravity: number;
  wind: { x: number; z: number; gust: number; pace: number };
  damping: number;
  iterations: number;
  time: number;
}

/** The pointer in layer units, with its speed (units per second). */
export interface PointerInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  /** Strength of the fold the pointer pushes into the sheet. */
  push: number;
}

export type Look = "solid" | "wireframe" | "glass";

/** A picture, or a function that gives the picture at time t seconds
 * (a video frame). */
export type TextureSource = MarketingRaster
  | ((t: number) => MarketingRaster);

export interface RenderOptions {
  width: number;
  height: number;
  look: Look;
  background?: readonly [number, number, number];
  /** Light direction for the shading, x y z. */
  light?: Vec3;
  /** Wire colour for the wireframe look. */
  wire?: readonly [number, number, number];
  /** Glass: how far the picture bends through folds, in pixels. */
  bend?: number;
}
