// The craft blocks (LEDGER 4yk, unit library parity): one list for the
// catalogue, the page runtime and the maker's hints.
import { described } from './web-craft-kit.mjs';
import { CRAFT_A } from './web-craft-a.mjs';
import { CRAFT_B } from './web-craft-b.mjs';
import { CRAFT_C } from './web-craft-c.mjs';
import { CRAFT_D } from './web-craft-d.mjs';

export const CRAFT = [...CRAFT_A, ...CRAFT_B, ...CRAFT_C,
  ...CRAFT_D];
export const CRAFT_BLOCKS = described(CRAFT);
export const CRAFT_ADAPTERS = Object.fromEntries(CRAFT.map((d) =>
  [d.id, d.adapter]));
export const CRAFT_HINTS = Object.fromEntries(CRAFT.map((d) =>
  [d.id, d.hint]));
