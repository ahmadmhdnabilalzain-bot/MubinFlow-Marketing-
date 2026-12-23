// Client-supplied fixtures: files a run uploads as the client's own
// input are not our art, so they are exempt from svg-art, and only that
// rule. The list is org/ui-bans-fixtures.json (path, reason, usedBy).
// A listed file that its run no longer names is a stale entry and fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACTIVE_GATES } from './rules-gates-ui.mjs';

const REGISTER = new Set(ACTIVE_GATES.map((g) => g.id));

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES_FILE = path.resolve(HERE, '..', '..', 'org',
  'ui-bans-fixtures.json');
// kind -> the one rule it exempts. A supplied fixture is a client's own
// input (.svg, named by a run); a vendored bundle is library code in a
// committed build (.js or .css) whose source holds nothing of the kind.
export const KINDS = {
  // a lab folder is a study or an experiment, never product: the register
  // gates (LEDGER 4tn) of tools/lib/rules-gates-ui.mjs are not asked of it;
  // W-K5's own gates still are
  'lab-study': { rules: 'register', folder: true, needsUse: false },
  // rival captures and proof pages (lead ruling, FIX-GREEN-4): third-party
  // art and proof output, never client output, so no UI gate is asked
  'lab-capture': { rules: 'all', folder: true, needsUse: false },
  'supplied-fixture': { rule: 'svg-art', ext: '.svg', needsUse: true },
  'vendored-bundle': { rule: 'decorative-3d', ext: '.js', needsUse: false },
};

export function readFixtures(file = FIXTURES_FILE) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).fixtures ?? [];
}

/** Is `rule` exempt for `rel`? Only the entry's own kind's rule is. */
export const exempt = (rule, rel, fixtures) => fixtures.some((f) => {
  const k = KINDS[f.kind];
  if (k?.folder) {
    return rel.startsWith(`${f.path}/`)
      && (k.rules === 'all' || REGISTER.has(rule));
  }
  return k && f.path === rel && k.rule === rule && rel.endsWith(k.ext);
});

// Problems in the list itself. `read` returns a file's text or null.
export function fixtureProblems(fixtures, read) {
  const out = [];
  for (const f of fixtures) {
    const k = KINDS[f.kind];
    if (k?.folder) {
      if (!f.reason) out.push(`${f.path}: a lab folder entry needs a reason`);
      continue;
    }
    if (!k || !f.path?.endsWith(k.ext) || !f.reason
      || (k.needsUse && !f.usedBy)) {
      out.push(`${f.path}: needs a known kind, a ${k?.ext ?? 'matching'} `
        + 'path, a reason and (for a fixture) usedBy');
    } else if (read(f.path) === null) {
      out.push(`${f.path}: listed but the file does not exist`);
    } else if (k.needsUse
      && !(read(f.usedBy) ?? '').includes(path.basename(f.path))) {
      out.push(`${f.path}: listed but not used by ${f.usedBy}`);
    }
  }
  return out;
}
