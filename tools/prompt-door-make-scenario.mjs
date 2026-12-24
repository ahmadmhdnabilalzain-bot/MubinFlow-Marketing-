// `media_make`'s make through the real usage gateway on this machine, the
// writer and fal stood in: no paid call leaves it (5bq, 4kg).
//   node --import tsx tools/prompt-door-make-scenario.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CLIENT, falQueue, request, rig, sheet,
} from '../packages/media-gen/tests/kit.ts';
import { fetchHttp } from '../packages/media-gen/src/http.ts';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { injectGate, openGate } from './lib/pre-make.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { DIRECTOR_CALLS, directorSays }
  from './lib/picture-direction-testkit.mjs';
import { standInCalls } from './lib/prompt-record-testkit.mjs';
import { jobDir, USAGE_FILE, withUsage, writeCap } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'door-make-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const JOB = 'INT-prompt-door-make';
const dir = jobDir(root, JOB);
writeCap(dir, 100);
fs.appendFileSync(path.join(dir, USAGE_FILE), `${JSON.stringify({
  callId: 'plan-call-1', outcome: 'ok', delivered: true,
  pool: { segments: ['s1'] } })}\n`);
standInCalls(dir, ['draft', 'stand-in-review', ...DIRECTOR_CALLS]);
injectGate(openGate());

// fal's queue, stood in behind the platform's fetch
const fal = falQueue();
const sent = [];
globalThis.fetch = async (url, init = {}) => {
  const got = await fal.http({ url: String(url), method: init.method
    ?? 'GET', headers: init.headers ?? {}, body: init.body });
  if (init.method === 'POST') sent.push(JSON.parse(init.body).prompt);
  return new Response(got.body, { status: got.status,
    headers: got.headers });
};

const writer = (words) => async (q) => (q.director ? directorSays(q)
  : q.review
  ? standInReading(q, words)
  : { callId: 'draft', costUsd: 0, text: words });
const ctx = { job: JOB, step: 'gen', role: 'generation-specialist',
  service: 'logo-and-identity', root, planId: 'plan-call-1',
  checklist: guidelinesOf().files };

async function outcome(road, ask) {
  const before = sent.length;
  const r = await rig({ http: fetchHttp, ...(ask ? { ask } : {}) });
  const ref = await sheet(r, { kind: 'image',
    prompt: 'a loaf on a wooden table' });
  const got = await withUsage(ctx, () => r.media.generate(CLIENT,
    request('image', { requestSheet: ref })));
  console.log(got.ok ? `PAID    ${road}: "${sent.slice(before).join()}"`
    : `REFUSED ${road}: ${got.message.slice(0, 130)}`);
}

await outcome('media_make with no writer', undefined);
await outcome('media_make, written and second-read', writer(
  'A round loaf on an oak board, soft window light from the left.'));
console.log(`vendor calls that went out: ${sent.length}`);
