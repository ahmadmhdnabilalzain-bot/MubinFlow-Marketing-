// One interface for both engines: a shot description in, a numbered
// PNG sequence (RGBA) out.
import type { Tracks } from "./compile";
import type { ShotInput } from "./schema";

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
  /** Folder holding texture files the shot names. */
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
}

export const framePath = (dir: string, n: number) =>
  `${dir}/frame_${String(n).padStart(4, "0")}.png`;
