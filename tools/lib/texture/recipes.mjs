// The whole library, in one list, checked for unique ids.
import { STONE } from './recipes-stone.mjs';
import { GROUND } from './recipes-ground.mjs';
import { METAL } from './recipes-metal.mjs';
import { CRAFT } from './recipes-craft.mjs';
import { TILE } from './recipes-tile.mjs';

export const RECIPES = [...STONE, ...GROUND, ...METAL, ...CRAFT, ...TILE];

const seen = new Set();
for (const r of RECIPES) {
  if (seen.has(r.id)) throw new Error(`duplicate material id ${r.id}`);
  seen.add(r.id);
}
export const byId = (id) => RECIPES.find((r) => r.id === id);
