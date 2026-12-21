// One interface for both engines: a shot description in, a numbered
// PNG sequence (RGBA) out.
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Tracks } from "./compile";
import type { ModelResult } from "./glb";
import type { ShotInput } from "./schema";

/** The textures that ship with the package (the label the demo shots
 * wear): where a render looks when the caller names no folder. */
export const DEFAULT_TEXTURES = path.join(path.dirname(
  fileURLToPath(import.meta.url)), "../assets");

export interface RenderOptions {
  outDir: string;
  /** 1-based, inclusive. Default: every frame. */
  from?: number;
  to?: number;
  step?: number;
  /** Override the shot's samples (Cycles samples / Three.js passes). */
  samples?: number;
  /** Use these tracks instead of simulating (same motion, any engine). */
  tracks?: Tracks;
  /** Folder holding texture files the shot names (default: the
   * package's own `assets`). */
  textureDir?: string;
}

export interface RenderResult {
  engine: string;
  files: string[];
  secondsTotal: number;
  secondsPerFrame: number[];
  tracks: Tracks;
  simSeconds: number;
  /** Three.js only: accumulation passes used for each frame. */
  passes?: number[];
}

export interface Availability { ok: boolean; reason?: string }

export interface ShotRenderer {
  readonly name: "blender" | "three";
  available(): Promise<Availability>;
  render(shot: ShotInput, opts: RenderOptions): Promise<RenderResult>;
  /** The shot as a GLB (`model.glb`, `model.json`) in `outDir`, where
   * the engine can: absent when it has no model path. */
  model?(shot: ShotInput, outDir: string): Promise<ModelResult>;
}

export const framePath = (dir: string, n: number) =>
  `${dir}/frame_${String(n).padStart(4, "0")}.png`;
