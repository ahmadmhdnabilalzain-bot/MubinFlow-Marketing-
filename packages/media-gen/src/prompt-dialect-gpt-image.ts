// GPT Image 2.6 reads a prompt as a spec with constraints: labelled
// sections on separate lines. Quality, complexity and background are
// request fields. Products and edits run here; words in the picture
// are never asked, a clean zone is left instead.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import {
  detailText, keepLine, refParts, zone,
} from "./prompt-grammar-picture";

export const gptImage: PictureDialect = {
  kind: "picture", family: "gpt-image", sep: "\n",
  kinds: ["photo", "product", "edit", "background", "illustration"],
  clauses: (s) => {
    const det = detailText(s);
    const head = s.kind === "edit"
      ? `Change only: ${s.change}.` : `Scene: ${s.scene}.`;
    return [...refParts(s), clause(`Use: ${s.use}.`, 1, "use"),
      clause(head, 2, "scene"),
      clause(`Subject: ${s.subject}.`, 2, "subject"),
      clause(det === "" ? "" : `Details: ${det}.`, 5, "details"),
      clause(keepLine(s), 2, "keep"),
      clause(`Constraints: ${zone(s)} No extra text, no logos, no `
        + "watermark.", 3, "constraints", false)];
  },
  fields: (s) => {
    const f: Record<string, string | number | boolean> = {
      aspect_ratio: s.aspect,
      quality: s.kind === "product" ? "high" : "medium" };
    if (s.kind === "edit") f.complexity = "low";
    f.background = s.background ?? "auto";
    return f;
  },
};
