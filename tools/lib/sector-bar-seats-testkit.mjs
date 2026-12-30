// Proof that the bar reaches the seats (LEDGER 5af): one website order
// for each sector through the real call builder (claudeAsk, the real
// guides and studies). The model process is a stand-in that keeps what
// it was sent: USD 0, nothing leaves the machine. Its output is filed in
// lab/sector-bar-join/.
//   node tools/lib/sector-bar-seats-testkit.mjs
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { useSpawn } from './claude-spawn.mjs';
import { barFor, barData } from './sector-bar.mjs';
import { withSectorBar } from './sector-bar-door.mjs';
import { withUsage } from './usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-seats-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const SEATS = ['creative-director', 'graphic-designer', 'web-developer',
  'generation-specialist', 'film-producer', 'film-editor',
  'marketing-strategist', 'copywriter', 'quality-reviewer',
  'account-manager'];
const MODEL = 'claude-sonnet-5-6';
let sent = '';

/** A model process that answers every point the message lists. */
useSpawn(() => {
  const p = new EventEmitter();
  p.stdout = new EventEmitter();
  p.stderr = new EventEmitter();
  p.stdin = Object.assign(new EventEmitter(), { end: (line) => {
    sent = JSON.parse(line).message.content.at(-1).text;
    const judging = sent.includes('You judge:');
    const ids = [...sent.matchAll(/^- ([a-z0-9-]+-\d+):/gm)]
      .map((m) => m[1]);
    const how = judging ? 'yes - scripted' : 'scripted answer';
    const result = `x\n<bar>\n${ids.map((i) => `${i}: ${how}`)
      .join('\n')}\n</bar>`;
    setImmediate(() => {
      p.stdout.emit('data', `${JSON.stringify({ type: 'result', result,
        modelUsage: { [MODEL]: {} }, total_cost_usd: 0 })}\n`);
      p.emit('close', 0);
    });
  } });
  return p;
});

const count = (re) => [...sent.matchAll(re)].length;

async function seat(order, role) {
  const step = role === 'quality-reviewer' ? 'review' : 'website-concept';
  await withSectorBar(() => order, () => withUsage({ job: 'INT-seats',
    step, root, role, service: 'website' }, () => claudeAsk({
      work: 'live-proof', model: MODEL,
    system: `You are the ${role}.`, task: 'Do this step.', step })));
  return `  ${role}: guides ${count(
    /^### From skills\/taste\/library\/sector-bars\//gm)}, studies ${count(
    /^#### From skills\/taste\/library\/websites\//gm)}, `
    + `${Math.round(Buffer.byteLength(sent) / 1024)} KB sent`;
}

for (const row of barData().sectors) {
  const order = { orderId: `o-${row.id}`, sector: row.id, signed: [] };
  const bar = barFor(order);
  console.log(`${row.id}: ${bar.ok ? `${bar.points.length} points, `
    + `${bar.studies.length} studies linked` : `NOT READY: ${bar.why}`}`);
  if (!bar.ok) continue;
  for (const role of SEATS) {
    try { console.log(await seat(order, role)); } catch (e) {
      console.log(`  ${role}: REFUSED: ${e.message}`);
    }
  }
}
fs.rmSync(root, { recursive: true, force: true });
