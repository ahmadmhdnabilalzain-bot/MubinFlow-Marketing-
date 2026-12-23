// The trades a design may be for: the ids of packages/field-library,
// read from its map files as text (they are TypeScript).
import fs from 'node:fs';

const MAP = new URL('../../../../packages/field-library/src/map/',
  import.meta.url);

export const LEAVES_IDS = new Set(fs.readdirSync(MAP)
  .flatMap((f) => [...fs.readFileSync(new URL(f, MAP), 'utf8')
    .matchAll(/leaf\(\s*[\w"-]+,\s*"([a-z0-9-]+)"/g)].map((m) => m[1])));
