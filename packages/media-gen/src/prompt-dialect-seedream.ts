// Seedream is asked only for character sheets (front, side and back
// views, one outfit) and for edits that keep everything else as it
// was; its prompts are short and have no sections.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { keepLine, refParts } from "./prompt-grammar-picture";

export const seedream: PictureDialect = {
  kind: "picture", family: "seedream", sep: " ",
  kinds: ["character-sheet", "edit"],
  clauses: (s) => {
    const body = s.kind === "edit"
      ? `Change only: ${s.change}. Keep everything else unchanged.`
      : `Character sheet of ${s.subject}: front, side and back views, `
        + `the same outfit in each, ${s.scene}.`;
    return [...refParts(s), clause(body, 1, "body"),
      clause(keepLine(s, "Keep"), 2, "keep"),
      clause(s.style === undefined ? "" : `Style: ${s.style}.`, 5,
        "style"),
      clause("No lettering, no logos.", 3, "no words", false)];
  },
  fields: (s) => ({ aspect_ratio: s.aspect }),
};
