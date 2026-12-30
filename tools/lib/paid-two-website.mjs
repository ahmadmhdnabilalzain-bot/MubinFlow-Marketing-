// One run of a website picture maker on a made order, for paid-two tests:
// `<order file> <wordmark> <fal log>`. Each process words its own prompt
// and waits at random before it answers. Prints one line: { ok, why }.
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { makersFor } from './website-makers.mjs';
import { config as loopOf, stepAsk } from './gen-loop-testkit.mjs';
import { fakeFal } from './paid-kill-fal.mjs';
import { makeImage } from './preview-image.mjs';
import { modelOfAgent } from './seat-model.mjs';

register();
const [file, wordmark, log] = process.argv.slice(2);
const http = fakeFal(log);
const wait = () => new Promise((r) => { setTimeout(r, Math.random() * 60); });
const deps = { live: true, wordmark, loop: loopOf(false),
  jobsRoot: path.dirname(file),
  ask: stepAsk(async (q) => {
    await wait();
    return { text: `a prompt, take ${process.pid}`, costUsd: 0,
      model: q.model ?? modelOfAgent('graphic-designer') };
  }),
  image: (a) => makeImage(a, { http, check: { notes: [], sections: [] } }) };
let out;
try {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const got = await makersFor(deps)['website-concept-pictures']({ order,
    file, jobNumber: 'INT-two' });
  out = { ok: got.ok !== false && got.records?.length > 0, why: got.message };
} catch (e) {
  out = { ok: false, why: String(e?.message ?? e) };
}
process.stdout.write(`\n@@${JSON.stringify(out)}\n`);
process.exit(0);
