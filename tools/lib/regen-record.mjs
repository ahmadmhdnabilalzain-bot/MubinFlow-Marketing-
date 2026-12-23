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

/** Each file is judged by a dry run first: a refused one stays as its
 * author left it, and the audit's own lines say why. */
export function record(root, run = pool(root), files = null) {
  let status = run('ingest-generated');
  for (const r of files ?? toRecord(root)) {
    if (r.service === null) {
      console.error(`${r.file}: no seat in the map; run node tools/`
        + 'pool.mjs ingest <file> --service <id> --segment <segment>');
      status = 1;
      continue;
    }
    const args = ['ingest', r.file, '--service', r.service, '--segment',
      r.segment];
    const dry = run(...args, '--dry-run');
    if (dry) {
      console.error(`${r.file}: the pool's audit refuses this wording (see `
        + 'above). The file is left as you wrote it: mend it and run again.');
      status = dry;
    } else status = run(...args) || status;
  }
  return status;
}
