// Nano Banana reads a described scene led by a verb, in positive
// words. Asked only for illustration and cartoon work: photographs
// and products go to GPT Image. A transparent background is a field.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { refParts, zone } from "./prompt-grammar-picture";

export const nanoBanana: PictureDialect = {
  kind: "picture", family: "nano-banana", sep: " ",
  kinds: ["illustration"],
  clauses: (s) => {
    const refs = refParts(s);
    const verb = refs.length > 0 ? "Create, using the references,"
      : "Create";
    return [...refs,
      clause(`${verb} ${s.use}: ${s.subject}, ${s.scene}.`, 1, "scene"),
      clause(s.framing === undefined ? "" : `${s.framing}.`, 4,
        "framing"),
      clause(s.light === undefined ? "" : `Light: ${s.light}.`, 5,
        "light"),
      clause(s.style === undefined ? "" : `Style: ${s.style}.`, 5,
        "style"),
      clause(zone(s), 3, "clean zone"),
      clause("Artwork only, free of lettering.", 3, "no words", false)];
  },
  fields: (s) => s.background === "transparent"
    ? { aspect_ratio: s.aspect, background: "transparent" }
    : { aspect_ratio: s.aspect },
};
