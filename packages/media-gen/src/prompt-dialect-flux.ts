// Flux 3.1, from the maker's guide recorded in
// org/guide-coverage/flux-3-1 (read 2026-12-24). What it says and this
// dialect follows: describe the finished picture, medium and look
// first, then subject, setting, light, framing and detail; name each
// reference by its number and say what it supplies; an edit is an
// instruction with what stays; there is no negative prompt, so only
// what is there is written. fal's prompt expansion stays off, so the
// prompt carries all that matters. Not found: a prompt length cap.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { keepLine, zone } from "./prompt-grammar-picture";
import { issue, type Issue, type PictureSpec } from "./prompt-types";

const cap = (s: string): string =>
  `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** The look first; the light and framing come after the scene. */
const opening = (s: PictureSpec): string =>
  `${cap(s.style === undefined ? s.use : `${s.use}, ${s.style}`)}.`;

const surfaces = (s: PictureSpec): string =>
  ["product", "logo", "background"].includes(s.kind)
    ? "Surfaces are clean and unmarked."
    : "Surfaces carry the wear of real use and stay unmarked by "
      + "lettering.";

/** fal names pictures "image 1" to "image 10", in list order. */
function faults(s: PictureSpec): Issue[] {
  const out = (s.refs ?? []).flatMap((x, i) =>
    x.tag.toLowerCase() === `image ${i + 1}` ? [] : [issue("ref-tag",
      `flux names picture ${i + 1} "image ${i + 1}", not "${x.tag}"`,
      `ref ${i}`)]);
  if (s.background === "transparent") out.push(issue("background",
    "fal's Flux 3.1 has no transparent ground: make it elsewhere"));
  return out;
}

export const flux: PictureDialect = {
  kind: "picture", family: "flux", sep: " ",
  kinds: ["photo", "product", "illustration", "character-sheet", "edit",
    "logo", "background", "person"],
  check: faults,
  clauses: (s) => [
    clause(s.kind === "edit" && s.change !== undefined
      ? `Change ${s.change}.` : "", 1, "change"),
    clause(opening(s), 1, "medium", false),
    ...(s.refs ?? []).map((x, i) => clause(
      `${cap(x.tag)} supplies ${x.use}.`, 1, `ref ${i}`)),
    clause(`${cap(s.subject)}. ${cap(s.scene)}.`, 1, "scene"),
    clause(s.light === undefined ? "" : `${cap(s.light)}.`, 4, "light"),
    clause(s.framing === undefined ? "" : `${cap(s.framing)}.`, 5,
      "framing"),
    clause(s.details === undefined ? "" : `${cap(s.details)}.`, 6,
      "details"),
    clause(s.kind === "edit" && (s.keep ?? []).length > 0
      ? `Keep ${s.keep!.join(" and ")} exactly unchanged.`
      : keepLine(s), 2, "keep"),
    clause(zone(s), 3, "clean zone"),
    clause(surfaces(s), 3, "surfaces", false),
  ],
  fields: (s) => ({ aspect_ratio: s.aspect,
    enable_prompt_expansion: false }),
};
