// The MubinFlow product family as code (LEDGER 4ih, 4ir, 4is): the
// eight products and the display rule of a coming-soon one, read from
// org/mubinflow-family.json. The order's signed brief decides live or
// not yet live; this file names the products and holds the rule.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', 'org', 'mubinflow-family.json');

/** The family file: { products: [{ name, sector, state }], comingDisplay }. */
export const family = (file = FILE) => JSON.parse(
  fs.readFileSync(file, 'utf8'));

/** The names of the products in a state ('live' or 'coming'). */
export const namesIn = (state, file) => family(file).products
  .filter((p) => p.state === state).map((p) => p.name);

/** The names of the coming-soon products. */
export const comingNames = (file) => namesIn('coming', file);

/** What a coming-soon product never carries (LEDGER 4is). */
export const comingNever = (file) => family(file).comingDisplay.never;
