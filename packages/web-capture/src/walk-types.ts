// What a walk is opened with and what each move answers.
import type { Control } from "./walk-rules";

export type WalkSize = "desktop" | "phone";

export type WalkOptions = {
  /** The client's hosts: nothing else is opened. */
  hosts: readonly string[];
  /** Where pictures and the trail are written. */
  out: string;
  size?: WalkSize;
  lang?: "en" | "ar";
  /** Moves before the walk ends, and seconds. */
  moves?: number;
  seconds?: number;
  allowLocal?: boolean;
  chromium?: string;
  upstream?: string;
};

export type WalkControl = Control & { refused: string | null };

export type WalkView = {
  status: "ok" | "refused" | "stopped";
  why: string | null;
  /** A picture of the view with the numbers drawn on it. */
  picture: string | null;
  url: string;
  title: string;
  controls: WalkControl[];
  moves: number;
  movesLeft: number;
};

export type Kept = {
  file: string; name: string; shows: string; url: string; at: string;
  size: WalkSize; lang: string; width: number; height: number;
  covered: string[];
};

export type KeepAnswer =
  | { ok: true; kept: Kept }
  | { ok: false; why: string; found: string[] };
