#!/usr/bin/env node
// The client's reference sites of an order (LEDGER 4pj). With the
// signed intake of the chat:
//   node tools/client-benchmarks.mjs list <intake.json>
//   node tools/client-benchmarks.mjs capture <intake.json>
// `capture` runs tools/capture.mjs on each site into the private
// references clone (MF_REFERENCES_DIR; never this repository, LEDGER
// 4mg), writes benchmarks.json beside the captures and exits 1 when a
// capture failed. Pushing the clone is `references.mjs push`.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { benchmarkRecords, captureBenchmarks } from
  './lib/client-benchmarks.mjs';
import { refsDir, requireClone } from './lib/references.mjs';
import { pathToFileURL } from 'node:url';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

export function main(argv, env = process.env) {
  const [cmd, file] = argv;
  if (!['list', 'capture'].includes(cmd) || !file) {
    console.error('usage: client-benchmarks.mjs list|capture <intake.json>');
    return 2;
  }
  const records = benchmarkRecords(read(file));
  if (cmd === 'list') {
    for (const r of records) console.log(`${r.id} ${r.url ?? `${r.handle} on ${
      r.platform}`} (${r.like})`);
    return 0;
  }
  const refDir = refsDir(env);
  requireClone(refDir);
  const run = (args) => spawnSync(process.execPath, args,
    { stdio: 'inherit' }).status ?? 1;
  const r = captureBenchmarks(records, { refDir, run });
  const first = r.results.find((x) => x.out);
  if (first) {
    const manifest = path.join(path.dirname(first.out), 'benchmarks.json');
    fs.writeFileSync(manifest, JSON.stringify(r.results.map(
      ({ id, url, handle, platform, like, dir, captured }) => ({ id,
        url, handle, platform, like, dir, captured })), null, 2) + '\n');
  }
  for (const x of r.results) {
    console.log(`${x.id} ${x.kept ? 'kept as a handle' : x.captured
      ? 'captured' : `FAILED ${x.error}`}`);
  }
  return r.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) {
    console.error(`client-benchmarks: ${e.message}`);
    process.exitCode = 1;
  }
}
