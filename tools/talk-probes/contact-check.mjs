// Runs the real contact check and its talks for the contact-check channel.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { contactStep } from '../lib/contact-check.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { counted } from './calls.mjs';
import { ends, read, temp } from './version-kit.mjs';

const VAGUE = { page: 'index.html', problem: 'Vague call', evidence: 'Go',
  recommendation: 'Say Call us', owner: 'copywriter' };

/** A no that answers each point held, on its own numbered line. */
const numbered = (task) => [...task.matchAll(/^(\d+)\. /gm)]
  .map((m) => `${m[1]}. I read it again and it still stands.`).join('\n')
  || 'I read them again.';

async function run(signs, findings = []) {
  const t = ends();
  const dir = temp(t, 'contact-');
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b/index.html'),
    '<html><body><a href="tel:1">Go</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o', client: 'Sample',
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  const say = (body) => ({ costUsd: 0, model: 'm',
    text: typeof body === 'string' ? body : JSON.stringify(body) });
  const ask = counted(async (q) => {
    if (q.step === 'contact-sign') {
      return say(signs.shift() ? { sign: true }
        : { sign: false, why: 'a page was missed' });
    }
    if (q.step === 'contact-word') {
      return say(q.task.includes('"settled"')
        ? { settled: true, words: 'I accept it' } : numbered(q.task));
    }
    if (q.step === 'contact-rule') {
      return say({ stands: true, words: 'File it as it is.' });
    }
    if (q.step === 'contact-have') {
      return say({ confirmed: true, words: 'I have it' });
    }
    return say({ summary: 'Read.', findings });
  });
  await contactStep({ file, jobNumber: 'J', deps: { ask, jobsRoot: dir } });
  const talks = read(file).contactTalks;
  t.done();
  return talks;
}

export default async function probe() {
  const open = await run([true], [VAGUE]);
  const good = await run([false, true]);
  const never = await run([false, false, false, false]);
  assert.equal(good.length, 1);
  assert.equal(never.length, 1);
  return { block: talkProblems(open), confirmed: good[0], third: never[0] };
}
