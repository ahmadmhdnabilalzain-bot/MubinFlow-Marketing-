// Muse Image 2, from the maker's guide recorded in
// org/guide-coverage/muse-image-2 (read 2026-12-24). What it says and
// this dialect follows: connected sentences in the order shot, scene,
// physical evidence, context, finish; each reference named as @Image1
// and on, case-sensitive, with what it is for; every mention of a tag
// counts towards the ten; an edit changes one thing and lists what
// stays. The maker's skill (same record) advises a required size as a
// field: fal takes it as aspect_ratio. Not found: a prompt length cap.
import { clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import type { Fields } from "./prompt-finish";
import { keepLine, zone } from "./prompt-grammar-picture";
import { issue, type Issue, type PictureSpec } from "./prompt-types";

const MOST = 10;

const cap = (s: string): string =>
  `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

const sentence = (s: string | undefined): string =>
  s === undefined ? "" : `${cap(s)}.`;

/** Tags are @Image1.. in list order; a mention counts, so does a picture
 * no tag names (the maker's API reference, edit-image). */
function tagFaults(s: PictureSpec): Issue[] {
  const refs = s.refs ?? [];
  const out = refs.flatMap((x, i) => x.tag === `@Image${i + 1}` ? []
    : [issue("ref-tag", `muse-image names picture ${i + 1} "@Image${
      i + 1}", not "${x.tag}"`, `ref ${i}`)]);
  const said = [s.subject, s.scene, s.change, s.details, s.framing,
    s.light, s.style].join(" ").match(/@image\d+/gi) ?? [];
  for (const tag of said) {
    const n = Number(tag.slice(6));
    if (!tag.startsWith("@Image") || n < 1 || n > refs.length) {
      out.push(issue("ref-tag", `no picture is sent as ${tag}`));
    }
  }
  if (refs.length + said.length > MOST) out.push(issue("refs-over",
    `muse-image counts each mention: at most ${MOST}`));
  return out;
}

function faults(s: PictureSpec): Issue[] {
  const out = tagFaults(s);
  const [w, h] = s.aspect.split(":").map(Number);
  if (s.aspect !== "auto" && !(w! / h! >= 0.25 && w! / h! <= 4)) {
    out.push(issue("aspect",
      `muse-image takes shapes from 1:4 to 4:1, not ${s.aspect}`, "aspect"));
  }
  if (s.background === "transparent") out.push(issue("background",
    "fal's Muse Image 2 has no transparent ground: make it elsewhere"));
  return out;
}

export const museImage: PictureDialect = {
  kind: "picture", family: "muse-image", sep: " ",
  kinds: ["photo", "product", "illustration", "character-sheet", "edit",
    "logo", "background", "person"],
  check: faults,
  clauses: (s) => [
    clause(s.kind === "edit" && s.change !== undefined
      ? `Change only this: ${s.change}.` : "", 1, "change"),
    clause(`${cap(s.use)}.`, 1, "use", false),
    ...(s.refs ?? []).map((x, i) => clause(
      `Use ${x.tag} for ${x.use}.`, 1, `ref ${i}`)),
    clause(sentence(s.framing), 4, "framing"),
    clause(sentence(s.light), 5, "light"),
    clause(`${cap(s.subject)}. ${cap(s.scene)}.`, 1, "scene"),
    clause(sentence(s.details), 6, "details"),
    clause(s.kind === "edit" && (s.keep ?? []).length > 0
      ? `Keep ${s.keep!.join(" and ")} exactly as it is.`
      : keepLine(s), 2, "keep"),
    clause(zone(s), 3, "clean zone"),
    clause(sentence(s.style), 5, "finish"),
  ],
  fields: (s): Fields => s.aspect === "auto" ? {}
    : { aspect_ratio: s.aspect },
};
