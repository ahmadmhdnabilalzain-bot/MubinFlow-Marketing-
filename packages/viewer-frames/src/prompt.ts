// What the model is told: the questions and how to answer, nothing
// about who made the file or what it was meant to be.
import { SEEN } from "./questions";

export const SYSTEM = [
  "You look at still frames taken in time order from one short video "
  + "and answer a fixed list of questions about what the frames show.",
  "You are told nothing about who made it or what it is for. Judge "
  + "only what is in the frames. If a frame set cannot show the "
  + "answer (for example, motion between frames you were not given), "
  + "say that plainly with a low confidence; never fill a gap with a "
  + "guess.",
  "You cannot hear. You are asked no question about sound.",
  "Call `show_frames` first. Then call `submit_report` once.",
  "For each question give: result `answered` (with problemFound, an "
  + "answer of what you saw in plain words, a confidence from 0 to 1, "
  + "and fromFrame and toFrame, the frame numbers the answer rests "
  + "on), `not-applicable` (the question does not apply to this "
  + "file) or `not-answered` (you could not judge it), the last two "
  + "with a reason.",
].join("\n\n");

/** The first message: the numbered questions. */
export function firstMessage(frames: number, refs: number): string {
  const q = SEEN.map((s) => `- ${s.id}: ${s.ask}`).join("\n");
  const r = refs > 0 ? ` ${refs} reference frame${refs > 1 ? "s" : ""} `
    + "will also be shown, marked as references: they are not part of "
    + "the file; use them only to compare." : "";
  return `${frames} frames are ready.${r}\n\nQuestions:\n${q}`;
}
