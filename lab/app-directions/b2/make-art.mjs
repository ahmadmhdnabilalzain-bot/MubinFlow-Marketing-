// node --import tsx lab/app-directions/b2/make-art.mjs [--dry] [name ...]
// Nano Banana 3 (text to image) on fal. The body is planned and checked
// by planFalEndpoint; the submit goes through the usage gateway
// (gatedFetch), so each call is metered and held to the USD 8 cap. The
// proxy adds the real key. Prompts are English; no text in any picture.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROMPTS } from './art-prompts.mjs';
const root = new URL('../../../', import.meta.url);
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'art');
process.env.MF_JOBS_ROOT ??= fileURLToPath(new URL(
  'lab/app-directions/b2/jobs', root));
const m = await import(new URL('packages/media-gen/src/index.ts', root).href);
const usage = await import(new URL('tools/lib/usage.mjs', root).href);
const { motionNoteCheck } = await import(new URL(
  'packages/host-prod/src/note-source.ts', root).href);
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const names = args.filter((a) => !a.startsWith('--'));
const check = await motionNoteCheck()('agency');
usage.writeCap(path.join(process.env.MF_JOBS_ROOT, 'internal',
  'INT-b2-art'), 8);
const URL_ = 'https://queue.fal.run/google/nano-banana-3';
const H = { 'content-type': 'application/json', authorization: 'Key x' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [name, p] of Object.entries(PROMPTS)) {
  if (names.length && !names.includes(name)) continue;
  if (fs.existsSync(path.join(out, name + '.png')) && !args.includes('--redo'))
    continue;
  const op = m.planFalEndpoint('google/nano-banana-3', { prompt: p.prompt,
    aspect_ratio: p.ratio, resolution: '1K', num_images: 1,
    output_format: 'png' }, { check, uploads: [],
    facts: { inputPictures: 0 } });
  if (op.ok === false) { console.log(name, 'refused:', op.message); continue; }
  console.log(name, 'planned, estimate micros', op.estimate ?? '');
  if (dry) continue;
  const sub = await usage.withUsage({ job: 'INT-b2-art', step: 'imagery',
    role: 'media-generation' }, () => usage.gatedFetch(URL_, { method: 'POST',
    headers: H, body: JSON.stringify(op.body ?? op.input ?? {
      prompt: p.prompt, aspect_ratio: p.ratio, resolution: '1K',
      num_images: 1, output_format: 'png' }) }));
  const j = await sub.json();
  if (!j.status_url) { console.log(name, 'submit failed', JSON.stringify(j)
    .slice(0, 200)); continue; }
  for (let i = 0; i < 90; i++) {
    const s = await (await fetch(j.status_url, { headers: H })).json();
    if (s.status === 'COMPLETED') break;
    await wait(2000);
  }
  const res = await (await fetch(j.response_url, { headers: H })).json();
  const img = res.images?.[0]?.url;
  if (!img) { console.log(name, 'no picture', JSON.stringify(res).slice(0,
    200)); continue; }
  fs.writeFileSync(path.join(out, name + '.png'),
    Buffer.from(await (await fetch(img)).arrayBuffer()));
  console.log(name, 'written');
}
const lines = usage.readUsage(path.join(process.env.MF_JOBS_ROOT,
  'internal', 'INT-b2-art'));
console.log('spent USD', usage.spentUsd(lines));
