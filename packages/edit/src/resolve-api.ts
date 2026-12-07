// What the Resolve engine needs from DaVinci Resolve Studio, as an
// interface of our own. One method for each thing the finishing
// engine does: the project, the media, a timeline brought in from the
// suite's interchange file, grades, the sound, the render settings,
// the queue and its state. engines/resolve/bridge.py maps each method
// to the scripting interface's calls (see docs/finishing-resolve.md);
// tests pass a recorded stand-in that answers the same methods.

/** A grade as the CDL values Resolve's SetCDL takes (strings of three
 * numbers, as its scripting document gives them). */
export type CdlWire = { slope: [number, number, number];
  offset: [number, number, number]; power: [number, number, number];
  saturation: number };

export type RenderWire = { targetDir: string; name: string;
  format: string; codec: string; width: number; height: number;
  fps: number; quality?: string; audioCodec?: string;
  settings: Record<string, string | number | boolean> };

export type JobState = "queued" | "rendering" | "complete" | "failed"
  | "cancelled";
export type JobStatus = { state: JobState; percent: number;
  seconds?: number; error?: string };

export interface ResolveSession {
  /** The product, its version, and whether it is the Studio edition. */
  hello(): Promise<{ product: string; version: string; studio: boolean;
    gpus: string[] }>;
  /** A new project with the film's size and rate. */
  project(o: { name: string; width: number; height: number;
    fps: number }): Promise<{ id: string }>;
  /** Source files into the media pool; says what it could not take. */
  media(o: { files: string[] }): Promise<{ imported: string[];
    missing: string[] }>;
  /** The timeline from an interchange file (the suite's own). */
  timeline(o: { file: string; format: "otio" | "fcpxml" | "edl";
    name: string }): Promise<{ name: string; clips: number }>;
  /** A CDL on one clip of the timeline (index from 1), on a node. */
  cdl(o: { clip: number; node: number; cdl: CdlWire }): Promise<boolean>;
  /** A LUT file on one clip's node (clip 0: every clip). */
  lut(o: { clip: number; node: number; path: string }): Promise<boolean>;
  /** A saved grade (.drx) on a clip (clip 0: every clip). */
  savedGrade(o: { clip: number; file: string }): Promise<boolean>;
  /** The mixed sound, as one file laid under the film. */
  sound(o: { file: string; samples: number }): Promise<boolean>;
  /** Render settings, then a job in the queue. */
  render(o: RenderWire): Promise<{ job: string }>;
  start(o: { jobs: string[] }): Promise<boolean>;
  status(o: { job: string }): Promise<JobStatus>;
  stop(): Promise<boolean>;
  close(): Promise<void>;
}
