// The Higgsfield catalogue as one list, and how to look a model up.
// The rows are in `hf-rows-*.ts` (what each page says) and
// `hf-listed.ts` (what the console lists without a page).
import { HF_FILM_A } from "./hf-rows-film-a";
import { HF_FILM_B } from "./hf-rows-film-b";
import { HF_FILM_C } from "./hf-rows-film-c";
import { HF_PICTURES } from "./hf-rows-picture";
import { HF_PICTURES_B } from "./hf-rows-picture-b";
import type { HfModel } from "./hf-types";

/** Every workflow the pages for developers document. */
export const HF_MODELS: readonly HfModel[] =
  [...HF_PICTURES, ...HF_PICTURES_B, ...HF_FILM_A, ...HF_FILM_B,
    ...HF_FILM_C];

const BY_ID = new Map(HF_MODELS.map((m) => [m.id, m]));

/** The row for an endpoint id, if the pages document it. */
export const hfModel = (id: string): HfModel | undefined => BY_ID.get(id);

/** Whether the row is a picture (otherwise a film). */
export const isPicture = (m: HfModel) =>
  m.kind === "picture" || m.kind === "picture-edit";

export { HF_LISTED, HF_NOT_SERVED } from "./hf-listed";
