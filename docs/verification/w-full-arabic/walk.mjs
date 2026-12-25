// Unpaid walk of the arabic-pass road through the real concept headline
// approval on a real order file: the seats and the gate are stand-ins, no
// model is called. Run: node --import tsx <this file>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { approveHeadlines } from '../../../tools/lib/arabic-headlines.mjs';
import { inFull } from '../../../tools/lib/talk-full-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
const intake = path.join(dir, 'intake.json');
fs.writeFileSync(intake, JSON.stringify({ brief: { business: 'a bakery' },
  transcript: 'CLIENT: keep it warm, never salesy.' }));
const file = path.join(dir, 'order.json');
fs.writeFileSync(file, JSON.stringify({ intake: { kind: 'chat',
  file: intake } }));

const vague = new Set();
let id;
const gate = async (lines) => ({ approved: true, models: ['claude-opus'],
  lines: lines.map((l) => ({ ...l, ar: `${l.ar}.` })) });
gate.say = () => async (role, move, task) => {
  const flag = /"settled"/.test(task) ? { settled: false }
    : /"stands"/.test(task) ? { stands: false }
      : /"confirmed"/.test(task) ? { confirmed: true } : {};
  const first = !vague.has(`${role} ${move}`);
  vague.add(`${role} ${move}`);
  console.log(`\n=== ${role} ${move}: ${task.length} characters asked`
    + `${task.includes('Sent back.') ? ' (sent back)' : ''}`);
  if (move === 'rule') console.log(task.slice(0, 420));
  if (first) return 'Make it stronger.';
  id ??= /"id":"([^"]+)","(?:en|wrote)"/.exec(task)?.[1];
  const got = JSON.parse(inFull(task, flag, 'the line reads as translated'));
  if (move === 'read') got.open = [{ id, why: 'translated' }];
  if (move === 'mend') got.lines = [{ id, ar: `أهلا${vague.size}` }];
  return JSON.stringify(got);
};

try {
  await approveHeadlines(file, { id: 'card-1',
    headline: 'Ask us / اسألنا' }, gate);
  console.log('\nAPPROVED');
} catch (e) { console.log(`\nSTOPPED: ${e.message.slice(0, 300)}`); }
const talk = fs.readdirSync(dir, { recursive: true }).map(String)
  .find((f) => /talk.*\.json$/.test(f));
console.log('talk file:', talk);
for (const t of JSON.parse(fs.readFileSync(path.join(dir, talk))).talks) {
  console.log(`\nTALK ${t.id} state=${t.state} rounds=${t.rounds}`);
  for (const x of t.turns) console.log(`-- ${x.by} ${x.kind}\n${x.text}`);
}
