#!/usr/bin/env node
// Cross-checks the org files and the skills tree. Exit 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkArtifacts, checkTemplates, checkReporting, checkSkillNames,
} from './lib/org.mjs';
import { checkLifecycle } from './lib/lifecycle.mjs';
import { checkWaivedBy } from './lib/waived.mjs';
import { checkRelease } from './lib/release.mjs';
import { checkServices } from './lib/services.mjs';
import { checkRoutes } from './lib/check-routes.mjs';
import { checkProduct } from './lib/product.mjs';
import { checkReleasedBy } from './lib/released-by.mjs';
import { checkApprovals } from './lib/approvals.mjs';
import { checkReleaseFlag } from './lib/release-flag.mjs';
import { loadLifecycle, loadRelease } from './lib/split.mjs';
import {
  checkArtifactFiles, checkAgentFiles, checkHandedOver,
} from './lib/completeness.mjs';
import { checkReservedNames } from './lib/names.mjs';
import { checkPatches } from './lib/patches.mjs';
import { checkRivals, awaitingSignOff } from './lib/rivals.mjs';

const HELP = `Usage: node tools/check-org.mjs [--root DIR] [--allow-patches]

Cross-checks org/, skills/, agents/ and the contract package.
  --root DIR     check the tree at DIR (default: this repository)
  --allow-patches  do not fail when a patches file under the contract
                 fixtures holds a record (on by default: the packs
                 are done, so every patches file must be empty)
  --help         show this text`;

const readJson = (root, name) =>
  JSON.parse(fs.readFileSync(path.join(root, 'org', name), 'utf8'));

// LEDGER 3j: every role pack says what its agent may do alone.
export function checkActingAlone(root, packs) {
  const out = [];
  for (const [id, cfg] of Object.entries(packs)) {
    if (cfg.kind !== 'role') continue;
    const file = path.join(root, 'skills', id, 'SKILL.md');
    const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (text !== null && !/^## Acting alone\b/m.test(text)) {
      out.push(`skills/${id}/SKILL.md: no "## Acting alone" section`);
    }
  }
  return out;
}

export function problems(root, opts = {}) {
  const org = readJson(root, 'org.json');
  const arts = readJson(root, 'artifacts.json').artifacts;
  const packs = readJson(root, 'packs.json').packs;
  const agents = new Set(org.agents.map((a) => a.id));
  const artIds = new Set(arts.map((a) => a.id));
  const life = loadLifecycle(root, org);
  const rel = loadRelease(root, agents);
  const runtime = readJson(root, 'runtime.json');
  const svcFile = readJson(root, 'services.json');
  const services = svcFile.services;
  const product = readJson(root, 'product.json');
  const rivals = opts.rivals === false ? []
    : checkRivals(readJson(root, 'category-rivals.json'), opts.now);
  return [
    ...rivals,
    ...checkArtifacts(arts, org),
    ...checkTemplates(arts, org, packs),
    ...checkReporting(org),
    ...checkSkillNames(root),
    ...life.problems,
    ...checkLifecycle(life.data, arts, org),
    ...checkReleaseFlag(root, arts, life.data, packs),
    ...rel.problems,
    ...checkRelease(rel.data, agents, artIds, root),
    ...checkServices(services, arts, life.data),
    ...checkRoutes(svcFile.routes, { services, life: life.data, agents,
      packs, always: services.find((s) => s.id === 'always')?.artifacts }),
    ...checkProduct(product, arts, rel.data.standingReleases,
      rel.data.classes, services, life.data),
    ...checkReleasedBy(life.data, arts, rel.data.classes),
    ...checkApprovals(readJson(root, 'approvals.json'), arts, org),
    ...checkWaivedBy(life.data, arts, rel.data.standingReleases,
      rel.data.classes),
    ...checkArtifactFiles(root, arts, packs),
    ...checkAgentFiles(root, org.agents, runtime, packs),
    ...checkHandedOver(root, arts, packs),
    ...checkReservedNames(root),
    ...checkActingAlone(root, packs),
    ...(opts.allowPatches ? [] : checkPatches(root)),
  ];
}

export function main(argv) {
  if (argv.includes('--help')) {
    console.log(HELP);
    return 0;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  const root = i >= 0 ? path.resolve(argv[i + 1]) : path.resolve(here, '..');
  let found;
  try {
    found = problems(root, { allowPatches: argv.includes('--allow-patches') });
  } catch (err) {
    found = [`cannot read org files: ${err.message}`];
  }
  for (const p of found) console.log(p);
  try {
    const f = JSON.parse(fs.readFileSync(
      path.join(root, 'org', 'category-rivals.json'), 'utf8'));
    const n = awaitingSignOff(f).length;
    if (n) console.log(`note: ${n} category-rivals entries await `
      + `${f.signedBy} sign-off`);
  } catch { /* a missing file is reported above */ }
  console.log(found.length ? `${found.length} problems` : 'org ok');
  return found.length ? 1 : 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
