// Makes org/file-map.json and the list of unused files (LEDGER 5dr).
//   node tools/file-map.mjs            summary only
//   node tools/file-map.mjs --check    fails on a new unused file
//   node tools/file-map.mjs --write    also writes the map and the lists
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { repoOf } from './lib/file-map/repo.mjs';
import { needs } from './lib/file-map/walk.mjs';
import { poolOf } from './lib/file-map/pool.mjs';
import { deletionList } from './lib/file-map/stays.mjs';
import { applyRuled } from './lib/file-map/ruled.mjs';
import { listOf, mapText, summary } from './lib/file-map/report.mjs';
import { keptOf } from './lib/file-map/kept.mjs';
import { WAITING, newlyUnused, waitingOf }
  from './lib/file-map/waiting.mjs';

export const ROOT = path.resolve(import.meta.dirname, '..');
const read = (root) => (p) => {
  try { return fs.readFileSync(path.join(root, p), 'utf8'); } catch {
    return '';
  }
};

export function fileMap(root = ROOT, skip = () => false) {
  const paths = execFileSync('git', ['ls-files', '-z'], { cwd: root,
    maxBuffer: 1 << 28 }).toString().split('\0')
    .filter((p) => p && fs.existsSync(path.join(root, p)) && !skip(p));
  const repo = repoOf(paths, read(root));
  const { roots } = JSON.parse(read(root)('org/file-map-roots.json'));
  const ruled = JSON.parse(read(root)('org/file-map-holders.json')
    || '{"holders":{}}').holders;
  const cfg = JSON.parse(read(root)('org/file-map-pool.json')
    || '{"content":[],"except":[],"entries":[]}');
  const { full: map, pool } = poolOf(repo, roots, ruled, cfg);
  pool.forEach((p) => { map.files.delete(p); map.undecided.delete(p); });
  map.unused = map.unused.filter((p) => !pool.has(p));
  const open = [...map.undecided.keys()];
  const owned = keptOf(repo, [...map.unused, ...open],
    [...map.files.keys()]);
  // the study is the owner's, used by something or not
  const study = paths.filter((p) => cfg.except.some((d) => p.startsWith(d)));
  study.forEach((p) => map.files.delete(p));
  const kept = new Set([...needs(map.edges, owned), ...study]
    .filter((p) => !map.files.has(p) && !pool.has(p)));
  kept.forEach((p) => map.undecided.delete(p));
  const rules = JSON.parse(read(root)('org/file-map-stays.json')
    || '{"goes":[""],"stays":[],"proven":{}}');
  const { unused, gone, held } = applyRuled(repo, map, kept, rules);
  return { ...map, repo, kept, pool, unused, held,
    deletable: deletionList(repo, map.edges, unused,
      { ...rules, gone }),
    size: (p) => fs.statSync(path.join(root, p)).size };
}

if (process.argv[1] === import.meta.filename) {
  const map = fileMap();
  console.log(summary(map));
  if (process.argv.includes('--check')) {
    // a file not shown to have a user is new debt, decided or not
    const fresh = newlyUnused([...map.unused, ...map.undecided.keys()],
      waitingOf(read(ROOT)(WAITING)));
    if (fresh.length) {
      console.error(`\nNo user (use it or delete it):\n${fresh.join('\n')}`);
      process.exitCode = 1;
    }
  }
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(ROOT, 'org/file-map.json'), mapText(map));
    const dir = path.join(ROOT, 'docs/verification/file-map');
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, text] of listOf(map)) {
      fs.writeFileSync(path.join(dir, name), text);
    }
  }
}
