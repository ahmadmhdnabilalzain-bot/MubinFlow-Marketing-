// The pool's record of a pack file whose words changed (LEDGER 4uv):
// what the generators wrote is recorded as generated; every other
// changed file goes through `pool.mjs ingest` at the seat the map
// already gives it, so the same audit judges it and may refuse it. A
// file new to the pool has no seat: a person names one.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { changedFiles, generatedOf, LEDGER } from './pool-ingest-check.mjs';
import { loadMap, plan } from './pool-map.mjs';

/** [{ file, service, segment }]; service is null with no seat. */
export function toRecord(root) {
  const changed = (changedFiles(root) ?? []).filter((f) => f !== LEDGER
    && !generatedOf(root, f) && fs.existsSync(path.join(root, f)));
  if (!changed.length) return [];
  const { entries } = plan(root, loadMap(root));
  return changed.map((file) => {
    const e = entries.find((x) => x.source === file);
    return { file, service: e?.services[0] ?? null,
      segment: e?.segment ?? null };
  });
}

const pool = (root) => (...args) => spawnSync(process.execPath,
  ['tools/pool.mjs', ...args], { cwd: root, stdio: 'inherit' }).status;

/** The changed files are judged together by one batch ingest: a
 * refused batch records nothing, and the audit names the file at fault.
 * Every file stays as its author left it. */
export function record(root, run = pool(root), files = null) {
  let status = run('ingest-generated');
  const changed = files ?? toRecord(root);
  for (const r of changed.filter((x) => x.service === null)) {
    console.error(`${r.file}: no seat in the map; run node tools/`
      + 'pool.mjs ingest <file> --service <id> --segment <segment>');
    status = 1;
  }
  if (changed.some((x) => x.service !== null)) {
    status = run('ingest-changed') || status;
  }
  return status;
}
