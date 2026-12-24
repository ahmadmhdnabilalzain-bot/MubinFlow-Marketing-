// Scene route: the shapes a host sees. A scene is a folder with an
// index.html; the result says what came out, what was measured and
// what was refused, and why.
import type { Loudness } from '../media';

export type SceneMode = 'stills' | 'draft' | 'final';

export interface SceneLimits {
  /** Total bytes of the scene folder. */
  maxBytes: number;
  maxFiles: number;
  /** Longest film, in seconds. */
  maxSeconds: number;
  maxFrames: number;
  /** Longest side of the canvas, in pixels. */
  maxSide: number;
  /** Time one seek may take, in milliseconds. */
  seekMs: number;
  /** Time the whole job may take, in milliseconds. */
  jobMs: number;
}

export interface SceneOptions {
  /** Folder with index.html and its local files. */
  folder: string;
  mode: SceneMode;
  /** Folder the outputs are written into (made if missing). */
  out: string;
  /** Stills: the times to capture, in seconds. */
  times?: number[];
  /** Final: 24, 30 or 60; the page's own fps is the default. */
  fps?: 24 | 30 | 60;
  /** Sub-frames per frame in final: a number (default 4), or 'auto':
   * four, and more where the picture moves far (see capture.ts). */
  samples?: number | 'auto';
  /** Most sub-frames 'auto' may use (default 24). */
  maxSamples?: number;
  /** Shutter as a share of the frame interval (default 0.5). */
  shutter?: number;
  /** Parallel pages (default 3). */
  workers?: number;
  /** Frames per encoded chunk (default 600). */
  chunkFrames?: number;
  limits?: Partial<SceneLimits>;
}

export type RefusalCode =
  | 'no-index' | 'no-video' | 'no-seek' | 'bad-video' | 'not-pure'
  | 'blocked-request' | 'page-error' | 'ink-cut' | 'limit-size'
  | 'limit-files' | 'limit-seconds' | 'limit-frames' | 'limit-side'
  | 'limit-seek' | 'limit-job' | 'bad-sound' | 'bad-request'
  | 'drawn-object';

export interface SceneRefusal {
  code: RefusalCode;
  message: string;
  /** The moment of the film the refusal is about, in seconds. */
  at?: number;
}

export interface BlockedRequest {
  url: string;
  reason: string;
}

export interface Jump {
  /** Frame index and time of the frame that jumps. */
  frame: number;
  seconds: number;
  /** Difference from the previous and the next frame, 0 to 1. */
  before: number;
  after: number;
}

export interface SceneMeasures {
  frames: number;
  /** Size of the frames written, in pixels. */
  width: number;
  height: number;
  fps: number | null;
  seconds: number;
  /** draft and final: the file. */
  bytes: number | null;
  /** draft and final: single-frame jumps, empty when clean. */
  jumps: Jump[] | null;
  loudness: Loudness | null;
  /** Wall-clock timings, in seconds. */
  timings: { check: number; capture: number; encode: number;
    total: number; perFrame: number };
}

export interface SceneResult {
  ok: boolean;
  mode: SceneMode;
  /** Files written, relative to the out folder. */
  files: string[];
  measures: SceneMeasures | null;
  refusals: SceneRefusal[];
  blocked: BlockedRequest[];
  warnings: string[];
  /** Cues named by event, waiting for the sound engine. */
  unsounded: string[];
}

export interface VideoSpec {
  w: number;
  h: number;
  duration: number;
  fps?: number;
}
