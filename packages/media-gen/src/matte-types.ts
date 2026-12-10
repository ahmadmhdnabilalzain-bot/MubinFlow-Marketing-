// What the cut-out (matte) code takes and gives. Nothing here holds a
// key, a client's name or a price.

/** One cut-out job: a still or a film, and where the files go. */
export type MatteJob =
  | { mode: "still"; src: string; outDir: string }
  | { mode: "film"; src: string; outDir: string; frames: number;
    fps?: number; longSide?: number; encode?: boolean };

/** What a cut-out gave. `cut` is RGBA with clean edges; for a film it
 * is the folder of frames, and `video` the ProRes 4444 file if asked. */
export type MatteDone = {
  ok: true; where: "cpu" | "runpod"; cut: string; alpha?: string;
  video?: string; frames: number; seconds: number;
  /** Millionths of a US dollar; 0 on the CPU, the table's rate on
   * RunPod. */
  cost: number; modelSha256: string;
};

/** A refusal or a failure, in words, with no key in them. */
export type MatteFail = {
  ok: false;
  code: "unavailable" | "refused" | "failed" | "not-connected";
  message: string;
  /** A RunPod job went out and no answer came: money may be taken. */
  chargeUnknown?: boolean;
  /** RunPod ran and took money (millionths of a dollar) but gave no
   * film. */
  charged?: number;
};

/** An outside program run: its exit code and what it printed. */
export type Runner = (cmd: string, args: string[]) =>
Promise<{ code: number; stdout: string; stderr: string }>;
