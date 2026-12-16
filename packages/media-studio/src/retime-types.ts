// Types of the re-timing: what the new voice gives, what comes back.

/** One line of the new voice, in seconds from the start of the film,
 * as the edit suite's transcript gives it. */
export type LineTiming = { line: string; start: number; end: number };

/** One thing that moved (or was left where it was), in words. */
export type RetimeChange = {
  kind: "scene" | "caption" | "sound" | "join" | "film" | "kept";
  id: string;
  /** The script line it follows; absent for what follows none. */
  line?: string;
  before: string;
  after: string;
};

export type RetimeResult =
  | { ok: true; composition: Record<string, unknown>;
    report: RetimeChange[] }
  | { ok: false; refusals: string[] };

/** The frames one script line owns after the voice changes, and the
 * frames its scenes owned before. A scene holds from its line's start
 * to the next line's start, so a pause stays on the picture before it. */
export type LineWindow = {
  line: string;
  /** First frame and length of the old scenes of the line. */
  oldStart: number;
  oldLength: number;
  /** First frame (inclusive) and end (exclusive) of the new window. */
  start: number;
  end: number;
};
