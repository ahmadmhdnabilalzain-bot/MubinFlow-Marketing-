// The whole first set, in one list: [{ id, kind, tags, make }].
import { UI } from "./recipes-ui.mjs";
import { MOTION } from "./recipes-motion.mjs";
import { TONAL } from "./recipes-tonal.mjs";
import { AMBIENCE } from "./recipes-ambience.mjs";

let n = 0;
const seeded = (r) => ({ ...r, seed: 1000 + n++,
  slug: r.id.startsWith(r.kind) ? r.id
    : `${r.kind}-${r.id}` });

export const RECIPES = [...UI, ...MOTION, ...TONAL, ...AMBIENCE]
  .map(seeded);
