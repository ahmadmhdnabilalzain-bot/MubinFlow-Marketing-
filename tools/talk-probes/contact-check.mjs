// Runs the real contact check and its talks for the contact-check channel.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import '../lib/open-hold-for-tests.mjs';
import { contactStep } from '../lib/contact-check.mjs';
import { withOutcome } from '../lib/run-outcome.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { counted } from './calls.mjs';
import { MARK, SAME, step } from './plant.mjs';
import { read } from './version-kit.mjs';

const VAGUE = { page: 'index.html', problem: 'Vague call', evidence: 'Go',
  recommendation: 'Say Call us', owner: 'copywriter' };

/** A no that answers each point held, on its own numbered line. */
const numbered = (task) => [...task.matchAll(/^(\d+)\. /gm)]
  .map((m) => `${m[1]}. I read it again and it still stands.`).join('\n')
  || 'I read them again.';

/** One made-up order with a built page; the folder stays for a second
 * run and a release, as a job's folder does. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-'));
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b/index.html'),
    '<html><body><a href="tel:1">Go</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o', client: 'Sample',
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  return { dir, file };
}

/** What the specialist writes once it has read with the manager's ruling. */
const AS_RULED = 'Read again, as ruled.';

/** The stand-in seats; `signs` says yes or no to each asked signature. The
 * director signs a reading made with the ruling. */
function seats(signs, findings = [], mended = false) {
  const say = (body) => ({ costUsd: 0, model: 'm',
    text: typeof body === 'string' ? body : JSON.stringify(body) });
  const ask = counted(async (q) => {
    if (q.step === 'contact-sign') {
      return say(signs.shift() || q.task.includes(AS_RULED) ? { sign: true }
        : { sign: false, why: 'a page was missed' });
    }
    if (mended && q.step === 'contact-confirm') {
      return say({ settled: true, words: 'It is put right.' });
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
    return say({ summary: q.task.includes(MARK) ? AS_RULED : 'Read.',
      findings });
  });
  return ask;
}

/** The check through the host's own wrapper, so a held talk files its
 * row. */
const check = ({ dir, file }, ask) => () => withOutcome(file, () =>
  contactStep({ file, jobNumber: 'J', deps: { ask, jobsRoot: dir } }), 'J');

async function run(signs, findings = [], w = world(), mended = false) {
  await check(w, seats(signs, findings, mended))();
  return read(w.file).contactTalks;
}

export default async function probe() {
  const left = world();
  const open = await run([true], [VAGUE], left);
  const block = talkProblems(open);
  // mended and built again: the same command ends the talk it left open
  fs.mkdirSync(path.join(left.dir, 'c'));
  fs.writeFileSync(path.join(left.dir, 'c/index.html'),
    '<html><body><a href="tel:1">Call us</a></body></html>');
  const order = JSON.parse(fs.readFileSync(left.file, 'utf8'));
  order.records.push({ artifact: 'website-build', buildDir: 'c' });
  fs.writeFileSync(left.file, JSON.stringify(order));
  const after = await run([true], [], left, true);
  assert.deepEqual(after.filter((t) => t.state !== 'confirmed'), []);
  const good = await run([false, true]);
  const w = world();
  const stuck = check(w, seats([false, false, false, false]));
  await step(stuck, (r) => (r.ok ? '' : r.message ?? r.code), SAME);
  const never = read(w.file).contactTalks;
  assert.equal(good.length, 1);
  assert.equal(never.length, 1);
  return { block, confirmed: good[0], third: never[0] };
}
