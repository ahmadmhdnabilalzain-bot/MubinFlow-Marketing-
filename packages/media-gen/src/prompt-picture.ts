// Picture prompts for three families. GPT Image 2.6 reads a prompt as
// a spec with constraints (labelled sections); Nano Banana reads a
// described scene led by a verb, in positive words; Seedream is asked
// only for character sheets and edits that keep all else unchanged.
// Each family is refused the jobs the host routes elsewhere. Words in
// the picture are never asked: a clean zone is left and described, and
// the renderer lays the words on.
import { clause, type Clause } from "./prompt-assemble";
import { finish, type Fields } from "./prompt-finish";
import { bindAll, checkRefs } from "./prompt-refs";
import {
  issue, refuse, type BuildResult, type Issue, type PictureFamily,
  type PictureKind, type PictureSpec,
} from "./prompt-types";

/** The kinds each family is built for, from the host's purpose lines. */
export const KINDS: Record<PictureFamily, PictureKind[]> = {
  "gpt-image": ["photo", "product", "edit", "background", "illustration"],
  "nano-banana": ["illustration"],
  "seedream": ["character-sheet", "edit"],
};

const ROUTE: Record<PictureKind, string> = {
  "photo": "gpt-image", "product": "gpt-image", "edit": "gpt-image",
  "background": "gpt-image", "illustration": "nano-banana",
  "character-sheet": "seedream",
  "logo": "Recraft (not built here)",
  "person": "Soul 2.0 (not built here)",
};

function checks(s: PictureSpec, w: Issue[], r: Issue[]): void {
  if (!KINDS[s.family].includes(s.kind)) r.push(issue("route",
    `${s.family} is not asked for a ${s.kind}; route it to ${
      ROUTE[s.kind]}`));
  if (s.words !== undefined) r.push(issue("words-in-picture",
    "no model is asked for words in a picture: leave a clean zone and "
    + "the renderer lays the words on"));
  if (s.kind === "edit" && s.change === undefined) r.push(issue(
    "edit-change", "an edit names its one change in `change`"));
  const refs = s.refs ?? [];
  if (refs.some((x) => x.kind !== "image")) r.push(issue("ref-kind",
    "a picture takes picture references only"));
  if (refs.length > 0) checkRefs(s.family, "references", refs, w, r);
  if (refs.length === 0 && (s.kind === "product" || s.kind === "edit")) {
    w.push(issue("no-reference", "a real product or an edit without "
      + "a reference is invented: composite the real photograph"));
  }
}

const zone = (s: PictureSpec): string => s.clean === undefined ? ""
  : `${s.clean.where} is plain ${s.clean.colour} and empty.`;

function gptClauses(s: PictureSpec): Clause[] {
  const keep = (s.keep ?? []).length === 0 ? "" : `Keep unchanged: ${
    s.keep!.join("; ")}.`;
  const det = [s.details, s.light, s.framing, s.style]
    .filter((x) => x !== undefined && x !== "").join("; ");
  const head = s.kind === "edit"
    ? `Change only: ${s.change}.` : `Scene: ${s.scene}.`;
  return [
    ...bindAll(s.refs ?? []).map((t, i) => clause(t, 1, `ref ${i}`)),
    clause(`Use: ${s.use}.`, 1, "use"), clause(head, 2, "scene"),
    clause(`Subject: ${s.subject}.`, 2, "subject"),
    clause(det === "" ? "" : `Details: ${det}.`, 5, "details"),
    clause(keep, 2, "keep"),
    clause(`Constraints: ${zone(s)} No extra text, no logos, no `
      + "watermark.", 3, "constraints", false),
  ];
}

function nanoClauses(s: PictureSpec): Clause[] {
  const refs = bindAll(s.refs ?? []).map((t, i) => clause(t, 1,
    `ref ${i}`));
  const verb = refs.length > 0 ? "Create, using the references," : "Create";
  return [
    ...refs,
    clause(`${verb} ${s.use}: ${s.subject}, ${s.scene}.`, 1, "scene"),
    clause(s.framing === undefined ? "" : `${s.framing}.`, 4, "framing"),
    clause(s.light === undefined ? "" : `Light: ${s.light}.`, 5, "light"),
    clause(s.style === undefined ? "" : `Style: ${s.style}.`, 5, "style"),
    clause(zone(s), 3, "clean zone"),
    clause("Artwork only, free of lettering.", 3, "no words", false),
  ];
}

function seedreamClauses(s: PictureSpec): Clause[] {
  const body = s.kind === "edit"
    ? `Change only: ${s.change}. Keep everything else unchanged.`
    : `Character sheet of ${s.subject}: front, side and back views, `
      + `the same outfit in each, ${s.scene}.`;
  return [
    ...bindAll(s.refs ?? []).map((t, i) => clause(t, 1, `ref ${i}`)),
    clause(body, 1, "body"),
    clause((s.keep ?? []).length === 0 ? "" : `Keep: ${
      s.keep!.join("; ")}.`, 2, "keep"),
    clause(s.style === undefined ? "" : `Style: ${s.style}.`, 5, "style"),
    clause("No lettering, no logos.", 3, "no words", false),
  ];
}

function fieldsOf(s: PictureSpec): Fields {
  const f: Fields = { aspect_ratio: s.aspect };
  if (s.family === "gpt-image") {
    f.quality = s.kind === "product" ? "high" : "medium";
    if (s.kind === "edit") f.complexity = "low";
    f.background = s.background ?? "auto";
  }
  if (s.family === "nano-banana" && s.background === "transparent") {
    f.background = "transparent";
  }
  return f;
}

/** The picture prompt for a spec, or the reasons it is refused. */
export function buildPicture(s: PictureSpec): BuildResult {
  const w: Issue[] = [];
  const r: Issue[] = [];
  checks(s, w, r);
  if (r.length > 0) return refuse(...r);
  const cs = s.family === "gpt-image" ? gptClauses(s)
    : s.family === "nano-banana" ? nanoClauses(s) : seedreamClauses(s);
  return finish(s.family, cs, w, r, fieldsOf(s),
    s.family === "gpt-image" ? "\n" : " ");
}
