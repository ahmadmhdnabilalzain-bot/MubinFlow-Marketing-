// The prompt builder: a model-free shot or picture spec in, that
// model family's prompt out, or a refusal with the reason. The route
// is the method's: the spec goes through the shared grammar (what is
// said, in what order), then the family's dialect (field names,
// heads, marks, limits, known faults). Does the same job as the
// templates in skills/generation-specialist, as code a test can check.
import { DIALECTS } from "./prompt-dialects";
import { buildFilm } from "./prompt-grammar-film";
import { buildPictureWith } from "./prompt-grammar-picture";
import {
  issue, refuse, type BuildResult, type FilmSpec, type PictureSpec,
  type PromptSpec,
} from "./prompt-types";

/** Build the prompt for the family the spec names. */
export function buildPrompt(spec: PromptSpec): BuildResult {
  const d = Object.hasOwn(DIALECTS, spec.family)
    ? DIALECTS[spec.family] : undefined;
  if (d === undefined) {
    return refuse(issue("family", "no dialect for this family"));
  }
  return d.kind === "picture" ? buildPictureWith(d, spec as PictureSpec)
    : buildFilm(d, spec as FilmSpec);
}
