// The fixed list of questions, each with its words for the model and
// whether a person could answer it from pictures alone.
import type { MarketingViewerQuestionId } from "@payroll/contract";

export type Question = {
  id: MarketingViewerQuestionId; ask: string; needsSound: boolean;
};

/** The questions, in the contract's order of asking. The last three
 * are asked of the finished file with no word of what it was meant
 * to do; their answers go beside the stated case for attention in
 * the review. */
export const QUESTIONS: readonly Question[] = [
  { id: "motion", needsSound: false, ask: "Does anything move in a "
    + "way that looks wrong or cheap: jumps, stutter, drift, "
    + "objects that float or fall without weight, a cut that "
    + "does not join?" },
  { id: "artefacts", needsSound: false, ask: "Are there visible "
    + "faults in the picture: warped or melting shapes, extra or "
    + "missing limbs or fingers, flicker, banding, smearing, "
    + "stray marks?" },
  { id: "lips-and-sound", needsSound: true, ask: "Do lips match "
    + "the speech, and does sound sit with the picture?" },
  { id: "product-true", needsSound: false, ask: "Is the product, "
    + "logo or lettering drawn the same in every frame, with no "
    + "change of shape, colour or spelling from frame to frame?" },
  { id: "names-and-prices-said", needsSound: true, ask: "Are the "
    + "names and prices that are spoken the right ones?" },
  { id: "voice-tone", needsSound: true, ask: "Does the voice have "
    + "a fitting tone and pace?" },
  { id: "music-mood-and-tempo", needsSound: true, ask: "Do the "
    + "music's mood and tempo fit the picture?" },
  { id: "words-on-screen-readable", needsSound: false, ask: "Can "
    + "every word shown on screen be read: size, contrast, time on "
    + "screen, nothing cut off or covered?" },
  { id: "about-after-two-seconds", needsSound: false, ask: "Looking "
    + "only at the frames of the first two seconds (the first message "
    + "says which they are), what is this about, in one plain "
    + "sentence? If you cannot tell, say so: that is a problem "
    + "found." },
  { id: "first-frame-stops-a-scroll", needsSound: false, ask: "Would "
    + "the first frame stop someone scrolling a feed, and why: what "
    + "in it would catch the eye, or why it would be passed? Judge it "
    + "from the first frame, and say what the first two seconds add. "
    + "If it would not, that is a problem found." },
  { id: "one-thing-remembered", needsSound: false, ask: "After the "
    + "last frame, what is the one thing a viewer would remember? "
    + "If nothing stands out, say so: that is a problem found." },
];

/** The questions the model is shown. */
export const SEEN: readonly Question[] =
  QUESTIONS.filter((q) => !q.needsSound);

/** What a sound question is answered with, always. */
export const CANNOT_HEAR = "This viewer cannot hear.";

/** What a still picture is answered with for motion and for sound. */
export const STILL_NO_MOTION = "A still picture has no motion.";
export const STILL_NO_SOUND = "A still picture has no sound.";

/** The words of the questions that change for a still picture. The
 * three of attention are asked of the picture itself. */
const STILL_ASK: Partial<Record<Question["id"], string>> = {
  "artefacts": "Are there visible faults in the picture: warped or "
    + "melting shapes, extra or missing limbs or fingers, banding, "
    + "smearing, stray marks?",
  "product-true": "Is the product, logo or lettering drawn clearly and "
    + "correctly: no odd shape, colour or spelling?",
  "words-on-screen-readable": "Can every word shown in the picture be "
    + "read: size, contrast, nothing cut off or covered?",
  "about-after-two-seconds": "Looking at the picture for a moment, what "
    + "is this about, in one plain sentence? If you cannot tell, say "
    + "so: that is a problem found.",
  "first-frame-stops-a-scroll": "Would this picture stop someone "
    + "scrolling a feed, and why: what in it would catch the eye, or why "
    + "it would be passed? If it would not, that is a problem found.",
  "one-thing-remembered": "After looking at it, what is the one thing a "
    + "viewer would remember? If nothing stands out, say so: that is a "
    + "problem found.",
};

/** The questions put to a still picture: the ones that apply to one,
 * in the words that fit one. Motion is not among them. */
export const STILL_SEEN: readonly Question[] = SEEN
  .filter((q) => q.id !== "motion")
  .map((q) => ({ ...q, ask: STILL_ASK[q.id] ?? q.ask }));


