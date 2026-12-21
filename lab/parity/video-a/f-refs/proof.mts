// f-refs proof (free): a three-shot ask made through the order's film
// maker with fake doors, each shot planned by the real media-gen
// planner (planFalOp, through planShotOp: the code the real door
// runs). Nothing is sent: no fal call, no model call.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from '../../../../tools/lib/social-genfilm.mjs';
import { fakePorts } from '../../../../tools/lib/genfilm-fakes.mjs';
import { standInPng } from '../../../../tools/lib/social-pictures.mjs';
import { filmRefusal } from '../../../../tools/lib/social-genfilm-plan.mjs';
import { planShotOp } from '../../../../tools/lib/social-genfilm-ports.mjs';
import * as mg from '../../../../packages/media-gen/src/index.ts';

const FILM = { speaker: { look: 'A woman in her thirties in a plain abaya '
  + 'and headscarf, at a bakery counter', voice: { id: 'EXAVITQu4vr4xnSDxMaL',
  language: 'en' }, bible: { face: 'round face, brown eyes' } },
place: 'the bakery counter and its marble top',
guest: { look: 'A man in his forties in a plain kandura at the counter',
  bible: { wardrobe: 'white kandura, grey watch' } },
shots: [
  { scene: 'She greets the camera at the counter in morning light',
    seconds: 4, line: 'Fresh from the oven at seven, come by.' },
  { scene: 'The guest nods at the counter in window light, locked-off',
    seconds: 3, with: ['place', 'guest'] },
  { scene: 'The tray slides across the marble in window light, locked-off',
    seconds: 3, endsOn: 'speaker' }] };
const CK = { check: { notes: [], sections: [] } };
const log: any[] = [];
const d = { ...fakePorts(log), speech: async () => ({
  bytes: Buffer.from('ID3-fake-voice'), costUsd: 0.0016 }), shot: async (a: any) => {
  const op: any = planShotOp(mg, CK.check, a);
  if (op.ok === false) throw new Error(op.message);
  log.push({ name: 'planned', op, a });
  return { bytes: Buffer.from('mp4'), costUsd: op.cost / 1e6 };
} };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frefs-'));
console.log('film refusal of the ask:', JSON.stringify(filmRefusal(FILM)));
const r: any = await makeGenFilm({ w: { film: FILM },
  plate: standInPng(), id: 'p1', dir, d });
if (r.error) throw new Error(r.error);
console.log('doors called:', log.filter((x) => x.name !== 'planned')
  .map((x) => x.name).join(' '));
for (const [i, x] of log.filter((l) => l.name === 'planned').entries()) {
  const { op } = x;
  const body = Object.fromEntries(Object.entries(op.body).map(([k, v]) =>
    [k, typeof v === 'string' && v.length > 120 ? `${v.slice(0, 40)}...`
      : Array.isArray(v) ? `[${v.length} item(s), data addresses]` : v]));
  console.log(`\nshot ${i + 1}: ${op.endpoint}`);
  console.log(`  uploads: ${op.uploads.map((u: any) => `${u.field}`
    + `(${u.label})`).join(', ')}`);
  console.log(`  body: ${JSON.stringify(body)}`);
  console.log(`  price: ${op.cost} millionths of a dollar`);
  console.log(`  prompt: ${x.a.prompt}`);
}
console.log('\nrecord of the shots:');
for (const s of r.shots) console.log(`  ${s.id} fn=${s.fn} start=${s.start} `
  + `with=${JSON.stringify(s.with)} end=${s.end ?? 'none'}`);
console.log(`guest picture: ${r.guest.file}; spend (fake doors) USD ${
  r.spendUsd}`);
console.log('\n=== refusals ===');
const asks: [string, any][] = [
  ['an end frame on a spoken shot', { ...FILM, shots: [{ ...FILM.shots[0],
    endsOn: 'plate' }] }],
  ['a tag the film does not declare', { shots: [{ scene: 'A tray, '
    + 'locked-off, window light', seconds: 3, with: ['place'] }] }],
  ['a second character that is a real person', { ...FILM, guest: { look:
    'Sheikh Hamdan at the counter' } }]];
for (const [name, ask] of asks) console.log(`${name}:\n  ${filmRefusal(ask)
  .join('\n  ')}`);
const over: any = planShotOp(mg, CK.check, { fn: 'reference-to-video',
  prompt: 'p', seconds: 3, refs: Array.from({ length: 51 }, (_x, i) =>
    Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'),
      Buffer.from([i])])) });
console.log(`51 reference pictures (the model's planner):\n  ${over.message
  ?? 'planned'}`);
console.log('\nfal calls made: 0');
