// The prompts the real run would send for our own order, printed without
// a model call: the writer's task for each of the four forms, and the
// designer's task.
//   node --import tsx lab/w-social-design/print-prompts.mjs
import '../../tools/lib/ts-load.mjs';
import fs from 'node:fs';
import { OWN, openOwnOrder } from '../../tools/lib/social-own-order.mjs';
import { loopWriter } from '../../tools/lib/social-loop.mjs';
import { loopConfig } from '../../tools/lib/gen-loop-config.mjs';
import { RULES, layoutTask }
  from '../../tools/lib/social-layout-brief.mjs';

const out = new URL('./prompts/', import.meta.url);
const m = new Map();
const records = { get: async (k, id) => m.get(k + id),
  put: async (k, id, v) => { m.set(k + id, v); }, list: async () => [] };
await openOwnOrder(records);
const key = `${OWN.client}/${OWN.order}`;
const { days: _days, ...brief } = m.get(`social-facts${key}`).brief;
const brand = m.get(`social-brand${key}`);
const full = { ...brief, brandColours: brand.colours };
const { formWords, mixOf, slotsOf } = await import(
  '../../packages/worker-service/src/social-calendar.ts');
const slots = slotsOf('2026-12-28', mixOf(OWN.count, OWN.perPeriod),
  OWN.count);

for (const [i, slot] of slots.entries()) {
  let task = '';
  const ask = async (c) => { task ||= c.task; return { text: '[]',
    model: c.model }; };
  await loopWriter(ask, { config: loopConfig() })(full, [slot.day],
    'instagram', '', [], [formWords(slot.form)]).catch(() => {});
  fs.writeFileSync(new URL(`writer-${i + 1}-${slot.form}.txt`, out),
    `${task}\n`);
}
const frames = [{ en: { headline: '(headline)', body: '(line)' },
  ar: { headline: '(العنوان)', body: '(السطر)' } }];
fs.writeFileSync(new URL('designer-static.txt', out), `${RULES}\n\n${
  layoutTask({ brief: full, kind: 'post', picture: '(the writer\'s '
    + 'picture)', frames, height: 1350, screens: brand.screens })}\n`);
console.log(fs.readdirSync(out).join('\n'));
