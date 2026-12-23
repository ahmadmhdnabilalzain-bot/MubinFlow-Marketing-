// Tests only: short stand-in guides in a temporary root, so no test
// waits on the studies and none of these stand-ins can reach a real
// run. Importing it reads the bar from them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { barFor, useBarRoot } from './sector-bar.mjs';

const REPO = path.resolve(import.meta.dirname, '..', '..');
const DIR = 'skills/taste/library/sector-bars';
const guide = (title) => [`# ${title}`, '', '## The least a site must have',
  '', '- The first screen says what is sold and where.',
  '- A visitor reaches contact from every screen.', '',
  '## Typical weak versions', '', '- A wall of text.', ''].join('\n');

/** A root holding the real rows, each studied, with a short guide.
 * `change(data, dir)` plants a fault. */
export function standInRoot(change) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-'));
  const data = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/sector-bar.json'), 'utf8'));
  fs.mkdirSync(path.join(dir, DIR), { recursive: true });
  fs.mkdirSync(path.join(dir, 'org'));
  fs.writeFileSync(path.join(dir, DIR, 'any-site.md'), guide('Any site'));
  for (const row of data.sectors) {
    row.guide = `${DIR}/${row.id}.md`;
    for (const r of row.references) r.studied = 'stand-in';
    fs.writeFileSync(path.join(dir, row.guide), guide(row.id));
  }
  change?.(data, dir);
  fs.writeFileSync(path.join(dir, 'org/sector-bar.json'),
    JSON.stringify(data));
  return dir;
}

export const STAND_IN = standInRoot();
useBarRoot(STAND_IN);

/** The scene lines and sector points a maker states for this order. */
export function barLines(order) {
  return { scenes: [{ subject: 'The product on a plain table',
    source: 'a picture made from the client\'s own photograph',
    camera: 'eases from wide to close as the page scrolls',
    visitor: 'opens each detail and books from any screen' }],
  barPoints: barFor(order).points.map((p) => ({ point: p.id,
    how: 'The first screen states the offer and the button.' })) };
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

/** The block a scripted seat adds for every point the door carried. */
export const barAnswer = (k) => (k?.bar ? `\n<bar>\n${k.bar.points
  .map((p) => `${p.id}: the work answers this point plainly`)
  .join('\n')}\n</bar>` : '');
