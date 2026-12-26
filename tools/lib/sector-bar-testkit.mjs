// Tests only: the real rows with stand-in reference stores in a temporary
// root, so none of these can reach a real run. Importing it reads the
// bar from them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { barFor, useBarRoot } from './sector-bar.mjs';

const REPO = path.resolve(import.meta.dirname, '..', '..');

/** A root holding the real rows, each with three stand-in references. */
export function standInRoot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-'));
  const data = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/sector-bar.json'), 'utf8'));
  fs.mkdirSync(path.join(dir, 'org/rule-data'), { recursive: true });
  const rows = Object.fromEntries(data.sectors.map((row) => [row.id,
    [1, 2, 3].map((n) => `${row.id}-site-${n}`)]));
  fs.writeFileSync(path.join(dir, 'org/rule-data/bar-stores.json'),
    JSON.stringify({ rows }));
  fs.writeFileSync(path.join(dir, 'org/sector-bar.json'),
    JSON.stringify(data));
  return dir;
}

export const STAND_IN = standInRoot();
useBarRoot(STAND_IN);

/** The scene lines a maker states for this order. */
export function barLines(order) {
  return { depth: 'film', scenes: [{ subject: 'The product on a plain table',
    source: 'a picture made from the client\'s own photograph',
    camera: 'eases from wide to close as the page scrolls',
    visitor: 'opens each detail and books from any screen' }] };
}

/** The same order, with a sector when it names none. */
export const withSector = (order) => ({ sector: 'software', ...order });

/** The order with a passing sector comparison of its build as it now
 * stands, for tests that are about another gate. */
export function barPassed(order, version, orderFile) {
  const sector = order.sector ?? 'software';
  return { ...order, sector, barCompare: [{ version, weaker: false,
    record: buildRecordOf(order)?.stamp, row: barFor({ sector }).row.id,
    build: { sha256: buildOf(order, orderFile)?.sha256 } }] };
}
