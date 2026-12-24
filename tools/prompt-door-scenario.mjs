// One scenario a road through the real usage gateway on this machine, with
// stand-ins for every model and vendor: no paid call leaves it (5bq, 4kg).
//   node tools/prompt-door-scenario.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { buildRecord, fileRecord, requiredGuides, speechRecord }
  from './lib/prompt-record.mjs';
import { onRecord, standInReading, writeForMaker }
  from './lib/prompt-write.mjs';
import { DIRECTOR_CALLS, directorSays, standDirection }
  from './lib/picture-direction-testkit.mjs';
import { approvedScript, standInCalls }
  from './lib/prompt-record-testkit.mjs';
// the gateway, written as usage-conflicts.test.mjs reads it: every call
// below to a paid host goes through it, to a stand-in vendor
import { gatedFetch, jobDir, USAGE_FILE, withUsage, writeCap }
  from "./lib/usage.mjs";

const NANO = 'google/nano-banana-3';
const JOB = 'INT-prompt-door';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'door-scenario-'));
// stand-in calls never reach the repository's spend ledger
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const dir = jobDir(root, JOB);
writeCap(dir, 100);
fs.appendFileSync(path.join(dir, USAGE_FILE), `${JSON.stringify({
  callId: 'plan-1', outcome: 'ok', delivered: true,
  pool: { segments: ['s1'] } })}\n`);
// the writers' calls as the job's usage lines would show them
standInCalls(dir, ['draft', 'stand-in-review', 'loop-draft',
  'loop-review', 'w', 'r', ...DIRECTOR_CALLS]);
const ctx = { job: JOB, step: 'gen', role: 'generation-specialist',
  service: 'logo-and-identity', root, planId: 'plan-1',
  checklist: guidelinesOf().files };
let sent = 0;
globalThis.fetch = async () => {
  sent += 1;
  return new Response('{"request_id":"stand-in"}', { status: 200 });
};
const post = (host, p, body) => withUsage(ctx, () => gatedFetch(
  `https://${host}/${p}`, { method: 'POST', body: JSON.stringify(body) }));
const picture = (prompt) => post('queue.fal.run', NANO, { prompt });

async function outcome(road, pay) {
  const before = sent;
  try {
    await pay();
    console.log(`PAID    ${road} (${sent - before} call out)`);
  } catch (e) {
    console.log(`REFUSED ${road}: ${e.message.replace(/^.*?refused: /s, '')
      .slice(0, 150)}`);
  }
}

const followed = () => JSON.parse(standInReading({ draft: 'x',
  maker: NANO }).text).followed;
const writer = async (q) => {
  if (q.director) return directorSays(q);
  return q.review ? standInReading(q)
    : { callId: 'draft', text: 'A clay pot on a walnut table, low sun.' };
};

async function loopRoad() {
  const model = fakeModel();
  await generate(job({ kind: 'picture', model: 'nano_banana_3',
    direction: standDirection() }), {
    config: config(false),
    model: async (c) => {
      // a real call always carries its id; the testkit's does not
      const r = { callId: `loop-${c.step}`, ...await model(c) };
      return c.step === 'review' ? { ...r, text: JSON.stringify({
        ...JSON.parse(r.text), followed: followed() }) } : r;
    },
    render: async ({ plan }) => {
      await picture(plan);
      return { content: 'made' };
    } });
}

await outcome('a prompt built by code (no record)',
  () => picture('A tin of dates. No text.'));
await outcome('generation loop (draft, review, adjust)', loopRoad);
await outcome('write and second reading (preview, outside the loop)',
  async () => picture((await writeForMaker({ ask: writer, maker: NANO,
    brief: 'a pot' })).prompt));
await outcome('card road (record filed beside the card)', async () => {
  const out = fs.mkdtempSync(path.join(root, 'cards-'));
  // the record card-preview-run leaves beside a card, unfiled
  const prompt = 'A card picture.';
  fs.mkdirSync(path.join(out, 'card-1'));
  fs.writeFileSync(path.join(out, 'card-1', 'prompt-record.json'),
    JSON.stringify(buildRecord({ prompt, model: NANO, writerCallId: 'w',
      reviewCallId: 'r', followed: followed(),
      direction: standDirection() })));
  await onRecord(out, (a) => picture(a.prompt))({ prompt });
});
await outcome('a second payment on the same record (retry, remake)',
  () => picture('A card picture.'));
await outcome('words changed after the review', async () => {
  const got = await writeForMaker({ ask: writer, maker: NANO,
    brief: 'a pot' });
  await picture(`${got.prompt} No text.`);
});
await outcome('speech: the approved script', async () => {
  const script = 'Fresh bread from seven each morning.';
  fileRecord(speechRecord({ script,
    approval: approvedScript(root, script) }));
  await post('api.elevenlabs.io', 'v1/text-to-speech/voice-1',
    { text: script });
});
await outcome('a made-up reviewer call id', async () => {
  fileRecord(buildRecord({ prompt: 'A jug.', model: NANO, writerCallId: 'w',
    reviewCallId: 'invented', followed: followed() }));
  await picture('A jug.');
});
await outcome('sound with no record', () => post('api.elevenlabs.io',
  'v1/sound-generation', { text: 'a door chime' }));
await outcome('film with no record', () => post('queue.fal.run',
  'alibaba/happy-wan/image-to-video', { prompt: 'a slow push in' }));
await outcome('3D from a prompt with no record', () => post('queue.fal.run',
  'fal-ai/hunyuan-3d/v3/text-to-3d', { prompt: 'a brass lamp' }));
console.log(`vendor calls that went out: ${sent}; guides held for ${NANO}: ${
  requiredGuides(NANO).length}`);
