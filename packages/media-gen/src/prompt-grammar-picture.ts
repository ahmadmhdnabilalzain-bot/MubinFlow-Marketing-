// The picture grammar, the same for every family: the checks on a
// picture spec, and the parts every picture prompt is made of. Words
// in the picture are never asked: a clean zone is left and described
// and the renderer lays the words on. A dialect arranges the parts.
import { clause, type Clause } from "./prompt-assemble";
import type { PictureDialect } from "./prompt-dialect-types";
import { finish } from "./prompt-finish";
import { LIMITS } from "./prompt-limits";
import { bind, checkRefs } from "./prompt-refs";
import {
  issue, refuse, type BuildResult, type Issue, type PictureKind,
  type PictureSpec,
} from "./prompt-types";

/** The family a picture kind goes to when a dialect does not take it.
 * TODO: none yet for Muse Image 2 (LEDGER 4zm). */
const ROUTE: Record<PictureKind, string> = {
  "photo": "nano-banana", "product": "nano-banana",
  "edit": "nano-banana", "background": "nano-banana",
  "illustration": "nano-banana", "character-sheet": "nano-banana",
  "logo": "nano-banana", "person": "nano-banana",
};

/** Kinds whose request must say where the light comes from. */
const NEEDS_LIGHT = new Set<PictureKind>(["photo", "product", "person",
  "background"]);

/** The three elements a Nano Banana 3 request cannot go without: the
 * aspect ratio, the light, and a role for every reference (read in
 * still-requests.md, "Nano Banana 3 rules"). A missing one is refused,
 * so it is flagged before any paid call. */
export function required(s: PictureSpec, r: Issue[]): void {
  if (!/^(auto|\d{1,2}:\d{1,2})$/.test((s.aspect ?? "").trim())) {
    r.push(issue("aspect", "the aspect ratio is a field and is missing "
      + "or not a ratio such as 4:5, 9:16 or auto", "aspect"));
  }
  if (NEEDS_LIGHT.has(s.kind) && (s.light ?? "").trim() === "") {
    r.push(issue("light", "say where the light comes from: its "
      + "direction and its source", "light"));
  }
  (s.refs ?? []).forEach((x, i) => {
    if (((x.role as string | undefined) ?? "").trim() === "") {
      r.push(issue("ref-role", `reference ${i + 1} has no role: say what `
        + "to take from it and what not to copy", `ref ${i}`));
    }
  });
}

function checks(d: PictureDialect, s: PictureSpec, w: Issue[],
  r: Issue[]): void {
  if (!d.kinds.includes(s.kind)) r.push(issue("route",
    `${s.family} is not asked for a ${s.kind}; route it to ${
      ROUTE[s.kind]}`));
  if (s.words !== undefined) r.push(issue("words-in-picture",
    "no model is asked for words in a picture: leave a clean zone and "
    + "the renderer lays the words on"));
  if (s.kind === "edit" && s.change === undefined) r.push(issue(
    "edit-change", "an edit names its one change in `change`"));
  required(s, r);
  const ratios = LIMITS[d.family].aspects;
  if (ratios !== undefined && !ratios.includes(s.aspect)) r.push(issue(
    "aspect", `${d.family} does not take the ratio ${s.aspect}`, "aspect"));
  r.push(...d.check?.(s) ?? []);
  const refs = s.refs ?? [];
  if (refs.some((x) => x.kind !== "image")) r.push(issue("ref-kind",
    "a picture takes picture references only"));
  if (refs.length > 0) checkRefs(s.family, "references", refs, w, r);
  if (refs.length === 0 && (s.kind === "product" || s.kind === "edit")) {
    w.push(issue("no-reference", "a real product or an edit without "
      + "a reference is invented: composite the real photograph"));
  }
}

/** The clean zone left for words laid on later. */
export const zone = (s: PictureSpec): string => s.clean === undefined
  ? "" : `${s.clean.where} is plain ${s.clean.colour} and empty.`;

/** What must not change, as one line. */
export const keepLine = (s: PictureSpec, label = "Keep unchanged"):
string => (s.keep ?? []).length === 0 ? ""
  : `${label}: ${s.keep!.join("; ")}.`;

/** Light, framing, detail and style, joined, for a details section. */
export const detailText = (s: PictureSpec): string =>
  [s.details, s.light, s.framing, s.style]
    .filter((x) => x !== undefined && x !== "").join("; ");

/** The binding sentences of the references, one clause each. */
export const refParts = (s: PictureSpec): Clause[] =>
  (s.refs ?? []).map((x, i) => clause(bind(x), 1, `ref ${i}`));

/** The picture prompt for a spec in one dialect, or the refusals. */
export function buildPictureWith(d: PictureDialect, s: PictureSpec):
BuildResult {
  const w: Issue[] = [];
  const r: Issue[] = [];
  checks(d, s, w, r);
  if (r.length > 0) return refuse(...r);
  return finish(s.family, d.clauses(s), w, r, d.fields(s), d.sep);
}
