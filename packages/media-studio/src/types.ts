// The options a caller gives, and the shape the routes answer in.
import type { MarketingModelFacts } from "@payroll/contract";
import type {
  MarketingClock, MarketingFiles,
} from "@payroll/marketing/marketing";

/** The limits a caller may narrow; the contract's render limits are
 * the ceiling for stills and seconds. */
export type StudioLimits = {
  /** Longest film, in seconds (at most the contract's). */
  maxSeconds?: number;
  /** Most frames in one film. */
  maxFrames?: number;
  /** Time one render may take, in milliseconds. */
  jobMs?: number;
  /** Most bytes one stored file may have. */
  maxFileBytes?: number;
};

/** What the caller gives `createStudioMedia`. */
export type StudioMediaOptions = {
  files: MarketingFiles;
  clock: MarketingClock;
  /** Where working folders are made; outside the repository. */
  workRoot?: string;
  limits?: StudioLimits;
  /** The caller says Blender is installed; only then may a shot ask
   * for it. */
  blenderInstalled?: boolean;
  /** The sizes of a frame set, in place of the delivered ones: for a
   * stand-in engine. */
  frameShape?: import("@payroll/marketing-site-workspace").FrameShape;
  /** A folder of supplied models and fonts used in place of the studio's
   * own; the order's files are read through `files` as well. */
  shotAssets?: string;
  /** The shot engine; "blender" is honoured only when installed, and
   * "runpod-blender" only when the host gives `runpodBlender`. */
  shotEngine?: "three" | "blender" | "runpod-blender";
  /** Blender on the RunPod studio worker, built by the host with
   * `runpodBlenderRenderer` (its key, endpoint and money check are
   * the host's). Used when `shotEngine` is "runpod-blender". */
  runpodBlender?: import("@payroll/marketing-studio-three-d")
    .ShotRenderer;
  workers?: number;
  /** Frames sampled from a file for the analysis (default 8). */
  sampleFrames?: number;
  /** An id for an analysis record (a lower-case UUID). */
  newId?: () => string;
};

/** What a route made, as files in the working folder. */
export type RouteMade = {
  ok: true;
  /** Stills (or sampled frames), with the time of each. */
  frames: { path: string; atMs: number }[];
  /** The file, for a draft or a final. */
  film?: string;
  /** A scroll sequence's frame set, as one tar. */
  tar?: string;
  /** A GLB, for a model; its facts and size ride with it. */
  model?: { file: string; facts: MarketingModelFacts };
  /** Requests the page made that were refused, in words. */
  blocked: string[];
  /** Jumps the route measured itself, if it did. */
  jumpsAtMs?: number[];
};

/** A route's refusal, in the renderer's own words. */
export type RouteRefused = { ok: false; message: string };

/** The common input of the three routes. */
export type RouteInput = {
  work: string;
  /** Whose order files the route may read. */
  client: string;
  source: string;
  files: { path: string; text: string }[];
  mode: "stills" | "draft" | "final" | "model" | "frames";
  times: number[];
  opts: StudioMediaOptions;
  limits: Required<StudioLimits>;
};
