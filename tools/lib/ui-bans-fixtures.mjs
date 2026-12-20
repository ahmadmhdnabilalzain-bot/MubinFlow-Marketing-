// Client-supplied fixtures: files a run uploads as the client's own
// input are not our art, so they are exempt from svg-art, and only that
// rule. The list is org/ui-bans-fixtures.json (path, reason, usedBy).
// A listed file that its run no longer names is a stale entry and fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES_FILE = path.resolve(HERE, '..', '..', 'org',
  'ui-bans-fixtures.json');
export const EXEMPT_RULE = 'svg-art';

export function readFixtures(file = FIXTURES_FILE) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).fixtures ?? [];
}

export const isFixture = (rel, fixtures) => rel.endsWith('.svg')
  && fixtures.some((f) => f.path === rel);

// Problems in the list itself. `read` returns a file's text or null.
export function fixtureProblems(fixtures, read) {
  const out = [];
  for (const f of fixtures) {
    if (!f.path?.endsWith('.svg') || !f.reason || !f.usedBy) {
      out.push(`${f.path}: needs an .svg path, a reason and usedBy`);
    } else if (read(f.path) === null) {
      out.push(`${f.path}: listed but the file does not exist`);
    } else if (!(read(f.usedBy) ?? '').includes(path.basename(f.path))) {
      out.push(`${f.path}: listed but not used by ${f.usedBy}`);
    }
  }
  return out;
}
