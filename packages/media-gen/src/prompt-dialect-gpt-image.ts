// GPT Image, from OpenAI's own pages, read 2026-12-11: "Image
// prompting" (developers.openai.com/api/docs/guides/image-prompting)
// and "Image generation" (.../guides/image-generation). Verified for
// the wording below; the field names are the host catalogue's.
// - Complex prompts: labelled sections, scene, subject, details,
//   constraints. The guide says no special syntax is needed.
// - A real photograph is asked for in words ("photorealistic").
// - Edits: "change only X" and a list of what stays; references
//   are named by number and purpose; no extra text, logos, watermark.
// - A transparent cutout needs the words and the `background` field
//   set to transparent, in PNG; a drawn checkerboard is not alpha.
// - `quality` takes auto, low, medium, high, xhigh, max. `complexity`
//   defaults to high; the guide gives no reason to lower it, so it is
//   not set. `input_fidelity` is omitted on edits.
// - Not found: a maker figure for prompt length (ours stay "ours").
// Words in the picture are never asked: a clean zone is left.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import {
  detailText, keepLine, refParts, zone,
} from "./prompt-grammar-picture";
import type { PictureSpec } from "./prompt-types";

const REAL = "Medium: a real photograph, photorealistic.";
const CLEAR = "Isolate the subject on a fully transparent background; "
  + "no solid backdrop, no checkerboard, no scenery, no shadow.";

const real = (s: PictureSpec): string =>
  s.kind === "photo" || s.kind === "product" ? REAL : "";

export const gptImage: PictureDialect = {
  kind: "picture", family: "gpt-image", sep: "\n",
  kinds: ["photo", "product", "edit", "background", "illustration"],
  clauses: (s) => {
    const det = detailText(s);
    const head = s.kind === "edit"
      ? `Change only: ${s.change}.` : `Scene: ${s.scene}.`;
    const clear = s.background === "transparent" ? CLEAR : "";
    return [...refParts(s), clause(`Use: ${s.use}.`, 1, "use"),
      clause(head, 2, "scene"),
      clause(`Subject: ${s.subject}.`, 2, "subject"),
      clause(det === "" ? "" : `Details: ${det}.`, 5, "details"),
      clause(real(s), 4, "medium", false),
      clause(keepLine(s), 2, "keep"),
      clause(clear, 2, "transparent", false),
      clause(`Constraints: ${zone(s)} No extra text, no logos, no `
        + "watermark.", 3, "constraints", false)];
  },
  fields: (s) => {
    const f: Record<string, string | number | boolean> = {
      aspect_ratio: s.aspect,
      quality: s.kind === "product" ? "high" : "medium" };
    f.background = s.background ?? "auto";
    if (s.background === "transparent") f.output_format = "png";
    return f;
  },
};
