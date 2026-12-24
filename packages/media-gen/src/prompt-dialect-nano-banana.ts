// Nano Banana, checked against the maker's own page, read 2026-12-11:
// "Nano Banana image generation" (ai.google.dev, gemini-api/docs/
// image-generation), prompting guide and best practices. What it says
// and this dialect follows: say what the picture is for; be specific;
// full sentences, not a keyword list; use camera words such as
// "wide-angle shot"; name unwanted things by their positive opposite
// ("an empty street"), never "no cars"; a stylised piece reads as "A
// [style] of a [subject] ... The design features [qualities]".
// Transparency: `response_format.background: "transparent"` on Nano
// Banana 3 only, PNG only, and the page warns that "white background"
// or "solid background" in the prompt leaves fringes, so a transparent
// piece says only "isolated on a transparent background".
// Not found on that page: a prompt length cap; the host field names
// (the page's own are under response_format), so the fields keep the
// catalogue's. The host must pick Nano Banana 3 and PNG for alpha.
// Read again 2026-12-21 (Google's Nano Banana 3 guide and fal's page):
// an edit ends with a keep clause; the light, the ratio and each
// reference's role are required (prompt-grammar-picture.ts, required).
// References: up to 14, of which 10 objects and 4 characters on the
// newer models (page, "Use up to 14 reference images").
// The guide record org/guide-coverage/nano-banana-3 (2026-12-24): an
// edit names its change first and asks for nothing new; backdrop words
// spoil a transparent ground, so they are refused.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { keepLine, refParts, zone } from "./prompt-grammar-picture";
import { issue, type Issue, type PictureSpec } from "./prompt-types";

/** The closing words by kind: clean surfaces belong to product
 * cut-outs; a photograph of people keeps the wear of a used place. */
function surfaces(kind: string): string {
  if (kind === "illustration") {
    return "Pure artwork made of shape, colour and light.";
  }
  if (["product", "logo", "background"].includes(kind)) {
    return "Natural photographic detail on clean, unmarked surfaces.";
  }
  return "Natural photographic detail, with the wear of real use and "
    + "nothing lettered.";
}

const BACKDROP = /(white|black|solid) background|checkerboard/i;

function faults(s: PictureSpec): Issue[] {
  const said = [s.subject, s.scene, s.details, s.style].join(" ");
  return s.background === "transparent" && BACKDROP.test(said)
    ? [issue("background", "backdrop words leave fringes on a "
      + "transparent ground: describe the subject only")]
    : [];
}

export const nanoBanana: PictureDialect = {
  kind: "picture", family: "nano-banana", sep: " ",
  kinds: ["photo", "product", "illustration", "character-sheet", "edit",
    "logo", "background", "person"],
  check: faults,
  clauses: (s) => {
    const clear = s.background === "transparent";
    const via = s.refs !== undefined && s.refs.length > 0
      ? " from the references" : "";
    const edit = s.kind === "edit" && s.change !== undefined;
    return [
      clause(edit
        ? `Change only: ${s.change}. Keep everything else unchanged.` : "",
      1, "change"),
      clause(edit ? keepLine(s) : "", 2, "keep"),
      ...refParts(s),
      clause(edit
        ? `The finished picture is ${s.use}${via}: ${s.subject}, ${s.scene}.`
        : `Create ${s.use}${via}: ${s.subject}, ${s.scene}.`, 1, "scene"),
      clause(s.framing === undefined ? ""
        : `Framed as ${s.framing}.`, 4, "framing"),
      clause(s.light === undefined ? "" : `Lit by ${s.light}.`, 5,
        "light"),
      clause(s.style === undefined ? ""
        : `The design features ${s.style}.`, 5, "style"),
      clause(clear ? "The subject is isolated on a transparent "
        + "background." : zone(s), 3, "clean zone"),
      clause(edit ? "" : keepLine(s), 2, "keep"),
      clause(s.details === undefined ? ""
        : `${s.details.charAt(0).toUpperCase()}${s.details.slice(1)}.`,
      6, "details"),
      clause(surfaces(s.kind), 3, "no words", false)];
  },
  fields: (s) => s.background === "transparent"
    ? { aspect_ratio: s.aspect, background: "transparent" }
    : { aspect_ratio: s.aspect },
};
