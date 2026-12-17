// Runs every check against one pack and returns a result object.
import fs from 'node:fs';
import path from 'node:path';
import { packConfig } from './config.mjs';
import { loadContext } from './context.mjs';
import { problem } from './util.mjs';
import { checkFrontmatter } from './frontmatter.mjs';
import { checkFiles, checkLength } from './files.mjs';
import { checkStarters } from './starters.mjs';
import { checkRouter, checkLinks } from './links.mjs';
import { checkStructure } from './structure.mjs';
import { loadSources, tierCounts } from './sources.mjs';
import {
  checkCitations, checkUntaggedFacts, countTags,
} from './citations.mjs';
import { checkPlaceholders } from './placeholders.mjs';
import { checkEvals } from './evals.mjs';
import { checkFrame } from './frame.mjs';
import { checkWords } from './words.mjs';
import { checkBusinessRead } from './business-read.mjs';
import { checkExamples, notArtifacts } from './examples.mjs';

const EMPTY_STATS = {
  files: 0,
  lines: 0,
  sources: { total: 0, P: 0, S: 0, X: 0 },
  judgment: 0,
  unverified: 0,
  deferredLinks: 0,
  notArtifacts: [],
};

function aborted(id, file, message) {
  return {
    pack: id,
    result: 'FAIL',
    aborted: true,
    problems: [problem('config', file, null, message)],
    warnings: [],
    deferred: [],
    stats: EMPTY_STATS,
  };
}

function buildStats(ctx, sources, deferred) {
  return {
    files: ctx.entries.filter((e) => !e.isDir).length,
    lines: ctx.md.reduce((sum, f) => sum + f.lines.length, 0),
    sources: tierCounts(sources),
    ...countTags(ctx),
    deferredLinks: deferred.length,
    notArtifacts: notArtifacts(ctx),
  };
}

/** Untagged fact lines, from `org/untagged-baseline.json`: the lines
 * a pack already had stay allowed, a pack not listed has none, and a
 * count over its figure reports every line. */
export function loadUntaggedBaseline(root) {
  const f = path.join(root, 'org', 'untagged-baseline.json');
  if (!fs.existsSync(f)) return {};
  return JSON.parse(fs.readFileSync(f, 'utf8')).packs;
}

export function untaggedProblems(ctx, baseline) {
  const found = checkUntaggedFacts(ctx);
  return found.length > (baseline[ctx.id] ?? 0) ? found : [];
}

function verificationWarning(ctx) {
  const rel = `docs/verification/${ctx.id}.md`;
  if (fs.existsSync(path.join(ctx.root, rel))) return [];
  return [problem('verification-note', rel, null, 'note is missing')];
}

export function validatePack({ root, packDir, packs, baseline }) {
  const id = path.basename(packDir);
  const cfg = packConfig(packs, id);
  if (!cfg) {
    const msg = `unknown pack "${id}": not listed in org/packs.json`;
    return aborted(id, 'org/packs.json', msg);
  }
  if (!fs.existsSync(packDir) || !fs.statSync(packDir).isDirectory()) {
    const rel = path.relative(root, packDir) || packDir;
    return aborted(id, rel, 'pack directory not found');
  }
  const ctx = loadContext({ root, packDir, id, cfg, packs });
  const src = loadSources(ctx);
  const links = checkLinks(ctx);
  const problems = [
    ...checkFrontmatter(ctx),
    ...checkFiles(ctx),
    ...checkLength(ctx),
    ...checkStarters(ctx),
    ...checkRouter(ctx),
    ...links.problems,
    ...checkStructure(ctx),
    ...src.problems,
    ...checkCitations(ctx, src.sources),
    ...untaggedProblems(ctx, baseline ?? loadUntaggedBaseline(root)),
    ...checkPlaceholders(ctx),
    ...checkEvals(ctx),
    ...checkFrame(ctx),
    ...checkWords(ctx),
    ...checkBusinessRead(ctx),
    ...checkExamples(ctx),
  ];
  return {
    pack: id,
    result: problems.length === 0 ? 'PASS' : 'FAIL',
    aborted: false,
    problems,
    warnings: verificationWarning(ctx),
    deferred: links.deferred,
    stats: buildStats(ctx, src.sources, links.deferred),
  };
}
