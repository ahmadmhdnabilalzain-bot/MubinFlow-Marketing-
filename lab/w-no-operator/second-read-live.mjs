// Live case (LEDGER 4er): a brief returned three times, the last by the
// final seat. The real flow, tool host and product store run it; maker
// and signer are scripted (no paid call). The senior seat's answer comes
// from a fresh in-session reader: run once with no answer to write the
// case, then with the answer's file.
//   node --import tsx lab/w-no-operator/second-read-live.mjs <dir> [answer]
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from '../../tools/lib/visual-flow-make.mjs';
import { needsOf } from '../../tools/visual-flow.mjs';
import { choiceOf, secondReadSystem } from '../../tools/lib/second-read.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from '../../tools/lib/make-testkit.mjs';

const [out, answer] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '../..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const w = workdir('second-read-live');
process.env.MF_JOBS_ROOT = w.jobs;
const file = openOrder(w.dir);
const opts = { 'job-number': w.job, 'name-ar': 'مخبز الصباح' };

const ask = async (c) => {
  fs.writeFileSync(path.join(out, 'case.md'),
    `${secondReadSystem(c.seat)}\n\n${c.task}`);
  if (!answer) throw new Error('case written; no answer yet');
  const choice = choiceOf(fs.readFileSync(answer, 'utf8'));
  console.log(`SECOND READ by ${c.seat}: ${JSON.stringify(choice)}`);
  return choice;
};
const run = (artifact, session) => makeDispatch('make', file, artifact,
  opts, { read, write, needsOf, agents, root, session, secondRead: ask });

await run('business-read', inOrder(writesRead(readText()),
  says('VERDICT: approved\nGrounded.')));
const order = read(file);
const open = (v) => [v > 1 ? v - 1 : 0, v > 3 ? v - 2 : 0]
  .filter((n) => n > 0).map((n) => `s${n}-1`);
const make = (v) => submits(briefInput(order, 'for-review', v,
  open(v).map((point) => ({ point, done: 'Put the open item right.' }))));
const sign = (v, how) => signs('demo-bakery', 'client-brief', how, v,
  how === 'pass' ? open(v) : []);
await run('client-brief', inOrder(make(1), sign(1, 'return'), make(2),
  sign(2, 'return'), make(3), sign(3, 'return'), make(4), sign(4, 'pass')))
  .catch((e) => console.log(e.message));
const done = read(file);
console.log(`exit ${process.exitCode ?? 0}`);
for (const r of done.records.filter((x) => x.artifact === 'client-brief')) {
  console.log(`${r.kind} ${r.role} ${r.verdict ?? ''} round ${r.round}`);
}
for (const a of done.approvals ?? []) {
  console.log(`approval ${a.kind} ${a.seat ?? `${a.from}>${a.to}`}`);
}
process.exitCode = 0;
