// The shapes of the shader author: a brief goes in, a model port
// answers, and what comes out is passes that compiled, moved and
// were not blank, or the reasons they were refused.

/** A slider the maker asked for: the shader reads it as `u_<key>`. */
export type ShaderControl = { key: string; label: string; min: number;
  max: number; step: number; default: number };

export type ShaderBrief = {
  id: string;
  /** What the picture is, in the maker's words. */
  text: string;
  /** Sliders the shader must keep and read. */
  controls: ShaderControl[];
  /** Five hex colours, dark to light; the library palette if absent. */
  colours?: readonly string[];
};

export type ModelRequest = { briefId: string; prompt: string;
  attempt: number };
/** The model port: the session's model in use, a recording in tests. */
export type ShaderModel = (req: ModelRequest) => Promise<string>;

/** One pass as the model wrote it: the body of `vec3 shade(vec2 p)`. */
export type Pass = { name: string; body: string };
/** A pass with the contract header in front: full GLSL ES 3.00. */
export type AssembledPass = { name: string; source: string;
  /** Lines the header adds, to point a compile log at the body. */
  headerLines: number };

export type RefusalCode = "no-code" | "too-many-passes" | "too-long"
  | "forbidden" | "control-dropped" | "unbounded-loop" | "heavy-static"
  | "compile" | "blank" | "static" | "no-loop" | "heavy-measured";
export type Refusal = { code: RefusalCode; message: string };

/** What the browser measured on rendered frames (0..1 scales). */
export type Inspect = {
  /** Median luminance spread across a frame's pixels. */
  spread: number;
  /** Largest mean change from the first frame to any other. */
  motion: number;
  /** Change across the wrap from the last frame to the first. */
  seam: number;
  /** Median change between neighbouring frames. */
  step: number;
  /** Median milliseconds to draw one frame at the check size. */
  ms: number;
};

export type CheckResult =
  | { compiled: true; inspect: Inspect }
  | { compiled: false; pass: number; log: string };
/** The render check port: headless Chromium in the tests and live run. */
export type Checker = (passes: AssembledPass[], brief: ShaderBrief)
  => Promise<CheckResult>;

export type Attempt = { n: number; reply: string; refusals: Refusal[] };
export type Authored = {
  ok: boolean;
  briefId: string;
  attempts: Attempt[];
  /** The accepted passes (only when ok). */
  passes: AssembledPass[];
  inspect: Inspect | null;
};
