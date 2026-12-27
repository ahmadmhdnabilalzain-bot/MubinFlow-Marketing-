// A piece is finished only as what was ordered (LEDGER 5dj): a video
// with its film file there, a carousel with every slide. A part that is
// missing, whatever ended its making, is never made up by the others.
import { formOf } from "./social-calendar";
import { wholeCarousel } from "./social-carousel-whole";
import type { SocialPiece } from "./social-order-types";

/** Why the piece is not whole, or null. No seat can pass what is not
 * there. */
export function notWhole(p: SocialPiece): string | null {
  const failed = (p.design as { failed?: string } | undefined)?.failed;
  if (failed) return failed;
  // a placeholder is not the picture: its maker did not deliver
  if (p.standIn) return "the picture is not made: its maker did not deliver";
  const form = formOf(p);
  if (form === "motion" || form === "cinematic") {
    const f = p.film;
    const there = f?.file && !f.error && p.files.includes(f.file)
      && f.frames !== 0 && f.lengthMs !== 0;
    if (!there) return `the film is not there: ${
      f?.error || "no film file was made"}`;
    const short = (f.missing ?? []).filter((x) => !f.without?.includes(x));
    if (short.length) return `the film waits for its ${short.join(", ")}`;
    // a reel that speaks is not finished without its voice
    const lost = f.steps?.dialogue?.made?.error;
    return lost ? `the spoken take is not there: ${lost}` : null;
  }
  if (form !== "carousel") return null;
  const drawn = p.design?.slides ?? p.design?.frames ?? 0;
  if (!wholeCarousel(p.design)) return "the carousel has no slide after "
    + "its cover";
  return p.files.length >= drawn ? null
    : `a slide is missing: ${p.files.length} files for ${drawn} frames`;
}

/** A video still waiting for its script to be read has no film yet. */
export const notMade = (p: SocialPiece): boolean =>
  !p.film && p.script !== undefined;

/** The first piece that may not leave, said with its name, or null. */
export function heldBack(pieces: SocialPiece[]): string | null {
  for (const p of pieces) {
    const why = notWhole(p);
    if (why) return `${p.id}: ${why}`;
  }
  return null;
}
