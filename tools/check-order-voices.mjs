#!/usr/bin/env node
// The weekly voice check (free metadata reads): names any voice an order
// holds that is gone or expires within a year.
//   node tools/check-order-voices.mjs [jobs-root]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { goingVoices } from './lib/voice-cast.mjs';

const dirs = (at) => (fs.existsSync(at) ? fs.readdirSync(at,
  { withFileTypes: true }).filter((e) => e.isDirectory())
  .map((e) => path.join(at, e.name)) : []);

/** The voice casts on file under `clients/<C>/jobs/<job>/`. */
export function heldVoices(root) {
  return dirs(path.join(root, 'clients'))
    .flatMap((c) => dirs(path.join(c, 'jobs')))
    .flatMap((job) => fs.readdirSync(job, { recursive: true })
      .filter((f) => String(f).endsWith('-voice-cast.json'))
      .map((f) => ({ order: path.basename(job),
        ...JSON.parse(fs.readFileSync(path.join(job, String(f)), 'utf8')) })));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = process.argv[2] ?? process.env.MF_JOBS_ROOT;
  if (!root) throw new Error('name the jobs folder or set MF_JOBS_ROOT');
  const held = heldVoices(root);
  const going = await goingVoices(held);
  for (const g of going) console.log(`${g.order} ${g.name} `
    + `(${g.voiceId}): ${g.why}`);
  console.log(`${held.length} voice(s) on file, ${going.length} going`);
  process.exitCode = going.length ? 1 : 0;
}
