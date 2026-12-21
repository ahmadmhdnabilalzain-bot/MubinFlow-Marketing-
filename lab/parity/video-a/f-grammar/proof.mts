// f-grammar proof (free): the playbook's example film, planned through
// the order's own film maker with fake doors; the real media-gen film
// lint reads each completed scene. No fal call, no model call.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from '../../../../tools/lib/social-genfilm.mjs';
import { fakePorts } from '../../../../tools/lib/genfilm-fakes.mjs';
import { filmRefusal } from '../../../../tools/lib/social-genfilm-plan.mjs';
import * as mg from '../../../../packages/media-gen/src/index.ts';

const EXAMPLE = { speaker: { look: 'A woman in her thirties in a plain '
  + 'abaya and headscarf, at a bakery counter', voice: {
  id: 'EXAVITQu4vr4xnSDxMaL', language: 'en' } }, shots: [
  { scene: 'She stands at the counter in morning light and greets the '
    + 'camera', seconds: 5, line: 'Fresh from the oven at seven, come by.' },
  { scene: 'The tray of loaves slides onto the counter', seconds: 3 }] };
const log: any[] = [];
const d = { ...fakePorts(log), look: async (scene: string, o: any) => {
  const l = mg.lintFilm(scene, { seconds: o.seconds });
  if (l.refusals.length) throw new Error(l.refusals.map((x: any) =>
    x.message).join('; '));
  return { faults: l.faults.map((x: any) => x.code) }; } };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fgram-'));
const r: any = await makeGenFilm({ w: { film: EXAMPLE },
  plate: Buffer.from('plate'), id: 'p1', dir, d });
console.log('=== planned prompts of the playbook example ===');
for (const [i, l] of log.filter((x) => x.name === 'shot').entries()) {
  console.log(`\nshot ${i + 1} (${l.arg.fn}, ${l.arg.seconds} s):`);
  console.log(l.arg.prompt);
  const k = r.shots[i].look;
  console.log(`  asked:  ${k.asked}`);
  console.log(`  added:  ${k.added.join(', ') || 'nothing'}`);
  console.log(`  lint faults: ${(k.faults ?? []).join(', ') || 'none'}`);
}
console.log('\n=== refusals (free, before any call) ===');
for (const scene of ['A cinematic tray of loaves', 'Loaves with a '
  + 'subtitle below', 'A masterpiece, 8k, stunning bakery']) {
  console.log(`"${scene}":\n  ${filmRefusal({ shots: [{ scene,
    seconds: 3 }] }).join('\n  ')}`);
}
console.log('\nfal calls made: 0. doors called:',
  log.map((x) => x.name).join(' '));
