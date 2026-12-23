// Live run of the checks of LEDGER 4wx to 4zm over the repository's own
// records, with stand-ins for every model: nothing is paid, sent or
// posted. `node lab/w-round2-ledger/prove.mjs` from the root.
import '../../tools/lib/ts-load.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { appVisualFaults } from '../../tools/lib/app-visuals.mjs';
import { brandFaults } from '../../tools/lib/brand-rules.mjs';
import { ourCounts, theirCounts } from '../../tools/lib/library-parity.mjs';
import { looksRealDoor, shotsLookMade }
  from '../../tools/lib/social-genfilm-people.mjs';
import { openOwnOrder, OWN } from '../../tools/lib/social-own-order.mjs';
import { factsOf } from '../../tools/lib/site-facts.mjs';
import { memoryRecords } from '../../packages/worker-service/src/records.ts';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const say = (title, v) => console.log(`\n## ${title}\n${v}`);

const doc = read('jobs/mubinflow-ae-site/docs/website-copy.json');
say('4zf 4zg: our signed site copy, page by page', (doc.body ?? doc).pages
  .map((p) => `${p.path}: ${brandFaults(`${p.english}\n${p.arabic}`)
    .join('; ') || 'holds'}`).join('\n'));
say('4zf 4zg: a planted line', brandFaults('Better than Odoo: choose your '
  + 'modules, replace your staff, no more paperwork.').join('\n'));
const f = factsOf(read('jobs/mubinflow-ae-site/order.json'));
say('4zg: what the website writer is told of Marketing',
  f.productPositioning.Marketing.difference.map((l) => l.say).join('\n'));

const records = memoryRecords();
await openOwnOrder(records);
const o = await records.get('social-facts', `${OWN.client}/${OWN.order}`);
say('4yu: the order as the flow opens it', JSON.stringify({
  oneByOne: o.oneByOne, ownOrder: o.ownOrder, count: o.count,
  perPeriod: o.perPeriod, goals: o.brief.goals }));

say('4yk: designs held, theirs from the filed study, ours placeable',
  Object.entries(ourCounts('.')).map(([k, n]) => `${k}: ours ${n}, theirs `
    + theirCounts('.')[k]).join('\n'));
say('4wx: app visuals', appVisualFaults('.', read('org/app-visuals.json'))
  .join('\n') || 'every one is as listed; none made by an order yet');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'live-'));
const file = path.join(dir, 's1.mp4');
spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
  'testsrc=size=270x480:rate=24:duration=3', '-pix_fmt', 'yuv420p', file]);
const looksReal = looksRealDoor({ age: async () => ({ youngest: 40 }),
  judge: async () => ({ believed: false, change: 'skin like wax' }) });
say('4zj: a real film file, a stand-in judge saying no',
  await shotsLookMade([{ id: 's1', file, seconds: 3 }], { looksReal }));

// the same film twice: the judge refuses s1 once
const { makeGenFilm } = await import('../../tools/lib/social-genfilm.mjs');
const { fakePorts } = await import('../../tools/lib/genfilm-fakes.mjs');
const film = { shots: [{ scene: 'a baker lifts a tray', seconds: 3 },
  { scene: 'a tray of loaves', seconds: 3 }] };
const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'live-film-'));
for (const [n, no] of [[1, 's1'], [2, '']]) {
  const bought = [];
  const got = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir: kept, d: { ...fakePorts([]),
      shot: async (a) => { bought.push(`${a.shot}: ${a.prompt}`);
        return { bytes: Buffer.from(`mp4 ${a.shot} run ${n}`) }; },
      lastFrame: async (f, out) => fs.writeFileSync(out, fs.readFileSync(f)),
      looksReal: async (f) => (no && f.endsWith(`-${no}.mp4`)
        ? { believed: false, change: 'pores and uneven skin tone' }
        : { believed: true }) } });
  say(`4zj: run ${n} of one film`, `${got.error ?? 'film made'}\nbought: ${
    bought.join('\n  ')}`);
}
