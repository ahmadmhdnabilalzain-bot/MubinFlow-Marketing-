import { kitFiles, standInMakers, workOf }
  from './packages/worker-service/src/logo-standin.ts';
import { logoEvents, markLogoPaid, openLogoOrder }
  from './packages/worker-service/src/logo-store.ts';
import { memoryRecords } from './packages/worker-service/src/records.ts';
import { logoKitReadme } from './packages/worker-service/src/logo-readme.ts';
import { slotsOf } from './packages/worker-service/src/social-calendar.ts';
import { withSplit } from './packages/worker-service/src/social-split.ts';
import { factFaults } from './tools/social-briefing-check.mjs';

const at = '2026-12-25T06:00:00.000Z';
const r = memoryRecords();
await openLogoOrder(r, { client: 'c', order: 'o', at, regulated: true,
  business: 'Demo Bakery' });
const ev = logoEvents(r);
await markLogoPaid(r, 'c', 'o', { paid: true, event: { id: 'e1',
  amount: 150000, currency: 'AED', at } });
await ev.add('c', 'o', { kind: 'picked', concept: 'c1-1', at });
const m = standInMakers(r, ev.list);
console.log('logo kit', (await m.kit('c', 'o')).ok, 'gates',
  (await m.gates('c', 'o')).ok, 'deliver', (await m.deliver('c', 'o')).ok);
console.log((await workOf(r, 'c', 'o')).zip.paths.join('\n'));
console.log(logoKitReadme().split('----')[0]);
const mix = { static: 6, carousel: 6, motion: 6, cinematic: 6 };
for (const s of [undefined, { motion: 2, cinematic: 10 },
  { motion: 8, cinematic: 8 }]) {
  const use = withSplit(mix, s);
  const slots = slotsOf('2026-12-28', use, 24);
  const weeks = [0, 1, 2, 3].map((w) => slots.slice(w * 6, w * 6 + 6).length);
  console.log('split', JSON.stringify(s ?? 'none'), '-> pieces',
    slots.length, 'by week', weeks.join('/'), 'mix', JSON.stringify(use));
}
for (const t of ['You get 16 pieces a month.', 'thirty posts a month',
  'You get twelve posts a month.']) {
  console.log('package 1:', t, '->', JSON.stringify(factFaults([t], 1)));
}
