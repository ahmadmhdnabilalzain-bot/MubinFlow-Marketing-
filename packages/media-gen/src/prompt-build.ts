// The prompt builder: a shot or picture spec in, that model family's
// prompt out, or a refusal with the reason. Does the same job as the
// prompt templates in skills/generation-specialist, as code a host
// can call and a test can check.
import { buildPlainFilm } from "./prompt-film-plain";
import { buildPicture } from "./prompt-picture";
import { buildSeedance } from "./prompt-seedance";
import {
  issue, refuse, type BuildResult, type FilmSpec, type PictureSpec,
  type PromptSpec,
} from "./prompt-types";

const PICTURE = new Set(["gpt-image", "nano-banana", "seedream"]);

/** Build the prompt for the family the spec names. */
export function buildPrompt(spec: PromptSpec): BuildResult {
  if (PICTURE.has(spec.family)) return buildPicture(spec as PictureSpec);
  const f = spec as FilmSpec;
  if (f.family === "seedance") return buildSeedance(f);
  if (f.family === "kling" || f.family === "veo" || f.family === "wan") {
    return buildPlainFilm(f);
  }
  return refuse(issue("family", "no builder for this family"));
}
