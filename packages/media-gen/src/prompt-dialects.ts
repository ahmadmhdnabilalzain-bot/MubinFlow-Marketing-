// The registry: family name to dialect. Only the models of
// org/gen-models.json have one (LEDGER 4pa, 4pc). Adding a family is
// one dialect file and one line here; the grammar does not change.
import { flux } from "./prompt-dialect-flux";
import { happyWan } from "./prompt-dialect-happy-wan";
import { muse } from "./prompt-dialect-muse";
import { museImage } from "./prompt-dialect-muse-image";
import { nanoBanana } from "./prompt-dialect-nano-banana";
import type { Dialect } from "./prompt-dialect-types";
import type { Family, PictureFamily, PictureKind } from "./prompt-types";

export const DIALECTS: Record<Family, Dialect> = {
  "muse": muse, "happy-wan": happyWan, "nano-banana": nanoBanana,
  "flux": flux, "muse-image": museImage,
};

/** The kinds of picture each picture family is built for. */
export const KINDS: Record<PictureFamily, PictureKind[]> = {
  "nano-banana": nanoBanana.kinds,
  "flux": flux.kinds,
  "muse-image": museImage.kinds,
};
