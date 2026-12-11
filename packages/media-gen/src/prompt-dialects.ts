// The registry: family name to dialect. Adding a model family is one
// dialect file and one line here; the grammar does not change.
import { cinema } from "./prompt-dialect-cinema";
import { gptImage } from "./prompt-dialect-gpt-image";
import { kling } from "./prompt-dialect-kling";
import { minimax } from "./prompt-dialect-minimax";
import { nanoBanana } from "./prompt-dialect-nano-banana";
import { seedance } from "./prompt-dialect-seedance";
import { seedream } from "./prompt-dialect-seedream";
import type { Dialect } from "./prompt-dialect-types";
import { veo } from "./prompt-dialect-veo";
import { happyWan, wan } from "./prompt-dialect-wan";
import type { Family, PictureFamily, PictureKind } from "./prompt-types";

export const DIALECTS: Record<Family, Dialect> = {
  "seedance": seedance, "kling": kling, "veo": veo, "wan": wan,
  "happy-wan": happyWan, "cinema-studio": cinema, "minimax": minimax,
  "gpt-image": gptImage, "nano-banana": nanoBanana,
  "seedream": seedream,
};

/** The kinds of picture each picture family is built for. */
export const KINDS: Record<PictureFamily, PictureKind[]> = {
  "gpt-image": gptImage.kinds, "nano-banana": nanoBanana.kinds,
  "seedream": seedream.kinds,
};
