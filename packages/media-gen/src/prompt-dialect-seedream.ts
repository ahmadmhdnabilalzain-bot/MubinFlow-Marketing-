// Seedream 4.0 to 4.5, from BytePlus's own "Seedream 4.0-4.5 prompt
// guide" (docs.byteplus.com/en/docs/modelark/seedream-4-0-5-0-prompt-
// guide), read 2026-12-11. Verified for the wording below.
// - Whole sentences: subject, action, setting, then style; not a
//   list of keywords. Short and exact beats stacked ornament.
// - Words that must appear go in double quotes (we never ask for
//   words; a clean zone is left and no lettering is requested).
// - Edits: short, unambiguous, name the target, say what stays.
// - References: say what to take from each ("Image 1") and describe
//   the new scene. A set or a number of images asks for a series.
// - Not found: a maker figure for prompt length; the guide names no
//   aspect field (the host catalogue's `aspect_ratio` is kept).
// Seedream is asked only for character sheets and edits here.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { keepLine, refParts } from "./prompt-grammar-picture";

export const seedream: PictureDialect = {
  kind: "picture", family: "seedream", sep: " ",
  kinds: ["character-sheet", "edit"],
  clauses: (s) => {
    const body = s.kind === "edit"
      ? `Change only: ${s.change}. Keep everything else unchanged.`
      : `A character sheet of ${s.subject}: front, side and back `
        + `views, the same outfit in each, ${s.scene}.`;
    return [...refParts(s), clause(body, 1, "body"),
      clause(keepLine(s, "Keep"), 2, "keep"),
      clause(s.style === undefined ? "" : `Style: ${s.style}.`, 5,
        "style"),
      clause("No lettering, no logos.", 3, "no words", false)];
  },
  fields: (s) => ({ aspect_ratio: s.aspect }),
};
