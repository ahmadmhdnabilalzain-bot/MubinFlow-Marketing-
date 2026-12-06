#!/usr/bin/env node
// Cross-checks the org files and the skills tree. Exit 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkArtifacts, checkTemplates, checkReporting, checkSkillNames,
} from './lib/org.mjs';
import { checkLifecycle } from './lib/lifecycle.mjs';
import { checkRelease } from './lib/release.mjs';
import { checkReleaseFlag } from './lib/release-flag.mjs';
import { loadLifecycle, loadRelease } from './lib/split.mjs';

const readJson = (root, name) =>
  JSON.parse(fs.readFileSync(path.join(root, 'org', name), 'utf8'));

// Client approves, but the template has no Release line: to be fixed in
// the packs; remove each id from here when its template is fixed.
const TEMPLATE_GAPS = ['budget-allocation', 'design-deliverable',
  'landing-page-spec'];

export function problems(root) {
  const org = readJson(root, 'org.json');
  const arts = readJson(root, 'artifacts.json').artifacts;
  const packs = readJson(root, 'packs.json').packs;
  const agents = new Set(org.agents.map((a) => a.id));
  const artIds = new Set(arts.map((a) => a.id));
  const life = loadLifecycle(root, org);
  const rel = loadRelease(root, agents);
  return [
    ...checkArtifacts(arts, org),
    ...checkTemplates(arts, org, packs),
    ...checkReporting(org),
    ...checkSkillNames(root),
    ...life.problems,
    ...checkLifecycle(life.data, arts, org),
    ...checkReleaseFlag(root, arts, life.data, TEMPLATE_GAPS),
    ...rel.problems,
    ...checkRelease(rel.data, agents, artIds, root),
  ];
}

export function main(argv) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  const root = i >= 0 ? path.resolve(argv[i + 1]) : path.resolve(here, '..');
  let found;
  try {
    found = problems(root);
  } catch (err) {
    found = [`cannot read org files: ${err.message}`];
  }
  for (const p of found) console.log(p);
  console.log(found.length ? `${found.length} problems` : 'org ok');
  return found.length ? 1 : 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
