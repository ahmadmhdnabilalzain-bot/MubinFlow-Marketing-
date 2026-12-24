import { DESK, PHONE } from "../../contract/src/site-widths.mjs";
export type Locale = "en" | "ar";
export interface Viewport { name: "desktop" | "phone"; width: number;
  height: number; mobile: boolean }
export const VIEWPORTS: Viewport[] = [
  { name: "desktop", width: DESK, height: 900, mobile: false },
  { name: "phone", width: PHONE, height: 844, mobile: true },
];
export interface JudgeOptions {
  /** Folder holding the built site (index.html at its root). */
  dir?: string;
  /** Or a local URL already being served (localhost only). */
  url?: string;
  out: string;
  locales?: Locale[];
  viewports?: Viewport["name"][];
  chromium?: string;
  /** Extra browser arguments, e.g. to enable WebGPU. */
  chromiumArgs?: string[];
  /** Query parameter that switches language; default "lang". */
  langParam?: string;
  frames?: number;
  video?: boolean;
  /** Paths to judge, e.g. ["/", "/services"]; default ["/"]. */
  pages?: string[];
  /** Arabic folder, e.g. "/ar"; default is the `?lang=ar` switch. */
  arPath?: string;
  /** Run the throttled phone profile; default true. */
  throttle?: boolean;
  /** Run the slop checks and the width sweep; default true. */
  slop?: boolean;
}
export interface Numbers {
  fpsMean: number; fpsMin: number; fpsP5: number; frames: number;
  lcpMs: number | null; cls: number; totalBytes: number;
  requests: number; glBytes: number; glContexts: number;
  /** WebGPU buffer and texture bytes created, an estimate. */
  gpuBytes: number; gpuBuffers: number; gpuTextures: number;
  consoleErrors: string[];
  /** Interaction to Next Paint: worst and 75th percentile, in ms.
   *  0 means every interaction was under the 16 ms event threshold;
   *  null means none was driven. */
  inpWorstMs: number | null; inpP75Ms: number | null;
  interactions: number;
}
export interface RunResult { id: string; viewport: Viewport["name"];
  locale: Locale; frames: string[]; video: string | null;
  numbers: Numbers; dirRtl: boolean; overflowX: boolean;
  /** The path judged, "/" for the root. */
  page: string }
export interface FormCheck { id: string; ok: boolean; note: string;
  shot: string }
export interface Pack {
  /** The generic-look checks and the width sweep, per page. */
  slop?: import("./slop").SlopReport[];
  widths?: import("./widths").WidthRun[];
  source: string; when: string; runs: RunResult[];
  /** Phone runs under CPU and network throttling. */
  throttled: RunResult[]; forms: FormCheck[]; sheet: string }
/** The phone profile from the website standard. */
export const PHONE_PROFILE = { cpuSlowdown: 4, downKbps: 1600,
  upKbps: 750, rttMs: 150, width: PHONE, height: 844 } as const;
