// Render a walkthrough: the picture through HyperFrames, then the
// sound cues mixed on with ffmpeg.
import { renderPiece } from "../render";
import type { BrandInput } from "../tokens";
import { brandTokens } from "../tokens";
import { walkthrough } from "../templates/walkthrough";
import { mixCues } from "./mix";
import type { NoteCheck } from "./notes";
import type { WalkthroughInput } from "./spec";

export type WalkthroughOptions = {
  out: string;
  /** The reference notes the spec must not copy (LEDGER 4pk). A film is
   * never rendered without this check. */
  notes: NoteCheck;
  work?: string;
  quality?: "draft" | "looks" | "delivery";
  /** The sound library folder (lab/w-sound-library/audio). */
  sounds?: string;
  /** Render the picture only; a deliberate choice, never a fallback. */
  silent?: boolean;
};

export async function renderWalkthrough(brand: BrandInput,
  input: WalkthroughInput, o: WalkthroughOptions): Promise<string> {
  if (!o.sounds && !o.silent) {
    throw new Error("give `sounds` (the sound library folder), or set "
      + "`silent: true` for a picture-only render");
  }
  const t = brandTokens.parse(brand);
  const piece = walkthrough(t, input, undefined, o.notes);
  const pic = o.silent ? o.out : `${o.out}.silent.mp4`;
  await renderPiece(piece, t, { out: pic, format: piece.format,
    quality: o.quality ?? "looks", ...(o.work ? { work: o.work } : {}) });
  if (o.silent) return o.out;
  mixCues(pic, o.sounds!, piece.plan.spec.audio.cues,
    piece.duration, o.out);
  return o.out;
}
