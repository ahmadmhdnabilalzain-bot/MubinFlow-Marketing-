// The fixed list of questions, each with its words for the model and
// whether a person could answer it from pictures alone.
import type { MarketingViewerQuestionId } from "@payroll/contract";

export type Question = {
  id: MarketingViewerQuestionId; ask: string; needsSound: boolean;
};

/** The eight questions, in the contract's order of asking. */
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
];

/** What a sound question is answered with, always. */
export const CANNOT_HEAR = "This viewer cannot hear.";

/** The questions the model is shown. */
export const SEEN: readonly Question[] =
  QUESTIONS.filter((q) => !q.needsSound);
