// Writes org/rival-gaps/<service>.json with one open row for every
// rival and aspect, where the file does not exist yet. Existing files
// are never touched. Workers replace the rows with what they find.
//   node tools/rival-gaps-seed.mjs
import fs from 'node:fs';
import { ASPECTS, GAPS_DIR, SERVICES, rivalsOf } from './lib/rival-gaps.mjs';

fs.mkdirSync(GAPS_DIR, { recursive: true });
for (const service of SERVICES) {
  const file = `${GAPS_DIR}/${service}.json`;
  if (fs.existsSync(file)) continue;
  const rows = rivalsOf(service).flatMap((r) => ASPECTS.map((a) => ({
    id: `${service}.${r.id}.${a}`, rival: r.id, aspect: a,
    theirBest: { url: r.url, what: 'not studied yet',
      evidence: 'none yet' },
    ours: 'none', gap: 'not studied yet', unit: 'unassigned',
    status: 'open' })));
  const note = `Rival gaps of ${service} (LEDGER 4sl, 4sn, 4so, 4sq).`;
  fs.writeFileSync(file, `${JSON.stringify({ note, service, rows },
    null, 1)}\n`);
  console.log(`${service}: ${rows.length} rows`);
}
