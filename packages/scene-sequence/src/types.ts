// Types for a multi-shot sequence: ordered shots of looks, joined by
// transitions, with eased tracks on one shared timeline.

export type Param = number | string;
export type Settings = Record<string, Param>;

export const EASES = ["linear", "in", "out", "inOut", "outCubic",
  "outBack"] as const;
export type EaseKind = (typeof EASES)[number];

// A track moves one numeric setting of a shot from one value to
// another between two moments of the shot (seconds from its start).
export type Track = { param: string; from: number; to: number;
  ease?: EaseKind; start?: number; end?: number };

// How a shot joins the one before it. "cut" has no overlap; every
// other kind overlaps both shots for `seconds`.
export const TRANSITIONS = ["cut", "fade", "dissolve", "fadeblack",
  "wipeleft", "wiperight", "wipeup", "wipedown", "slideleft",
  "slideright", "slideup", "slidedown", "circleopen", "circleclose",
  "radial", "zoomin", "pixelize"] as const;
export type TransitionKind = (typeof TRANSITIONS)[number];
export type Join = { kind: TransitionKind; seconds: number };

export type Shot = { look: string; seconds: number; set?: Settings;
  tracks?: Track[]; lookStart?: number; into?: Join };

export type Format = "mp4" | "webm";
export type SequenceSpec = { shots: Shot[]; width: number;
  aspect?: [number, number]; fps: number; format: Format;
  crf?: number };

export type StillSpec = { width: number; aspect?: [number, number];
  format: "png" | "jpeg"; at: number } & (
  { shot: Shot; sequence?: undefined } |
  { sequence: SequenceSpec; shot?: undefined });

export type Mime = "image/png" | "image/jpeg";

// Draws one frame of a shot: look, settings, look time, size, type.
export type FrameSource = (shot: Shot, set: Settings, t: number, w: number,
  h: number, mime: Mime) => Promise<Buffer>;

export type PlannedShot = { index: number; frames: number;
  startFrame: number; joinFrames: number; kind: TransitionKind };
export type Plan = { width: number; height: number; fps: number;
  format: Format; shots: PlannedShot[]; totalFrames: number;
  seconds: number };
