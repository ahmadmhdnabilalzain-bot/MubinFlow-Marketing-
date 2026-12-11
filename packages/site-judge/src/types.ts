export type Locale = "en" | "ar";
export interface Viewport { name: "desktop" | "phone"; width: number;
  height: number; mobile: boolean }
export const VIEWPORTS: Viewport[] = [
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "phone", width: 390, height: 844, mobile: true },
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
  /** Query parameter that switches language; default "lang". */
  langParam?: string;
  frames?: number;
  video?: boolean;
}
export interface Numbers {
  fpsMean: number; fpsMin: number; fpsP5: number; frames: number;
  lcpMs: number | null; cls: number; totalBytes: number;
  requests: number; glBytes: number; glContexts: number;
  consoleErrors: string[];
}
export interface RunResult { id: string; viewport: Viewport["name"];
  locale: Locale; frames: string[]; video: string | null;
  numbers: Numbers; dirRtl: boolean; overflowX: boolean }
export interface FormCheck { id: string; ok: boolean; note: string;
  shot: string }
export interface Pack { source: string; when: string; runs: RunResult[];
  forms: FormCheck[]; sheet: string }
