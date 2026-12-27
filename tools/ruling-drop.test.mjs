// A dropped call at any step of a ruled remake: the next run asks it
// again, keeps what was paid for, buys nothing twice and ends as a run
// with no drop does (LEDGER 5dp).
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { dropper } from './lib/drop-testkit.mjs';
import { noteLine } from './lib/usage-watch.mjs';

/** The line the paid door writes as a send leaves (usage.mjs). */
const PAID = { provider: 'fal', model: 'm', callId: 'sent-1',
  outcome: 'pending', status: null };

const judged = (c) => c.task.includes('--- the made thing ---');
const review = (c) => JSON.stringify({ adjustments: judged(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });

/** One job whose sheet stays as it was until the ruling (`same`) or is
 * remade before it; `answer`: the judge on what was made on the ruling.
 * `sent`: a render that is dropped dies after its send has left. */
function world({ same, answer }, at, sent = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-drop-'));
  const { calls, may } = dropper(at);
  const made = [];
  let ruledYet = false;
  const on = (name, say) => (c) => {
    may(name);
    return say(c);
  };
  const model = fakeModel({ review: on('review', review),
    draft: on('draft', () => 'draft v1'),
    confirm: on('confirm', (c) => (answer && ruledYet
      && c.files?.[0]?.bytes.toString() === 'on the ruling'
      ? '{"settled":true,"words":"Straight."}'
      : '{"settled":false,"words":"Still bent."}')),
    adjust: on('adjust', (c) => JSON.stringify({ outcomes: [{ index: 0,
      status: 'applied' }], text: c.task.includes('which you follow')
      ? 'draft, on the ruling' : same ? 'draft v1' : 'draft v2' })),
    ack: on('ack', (c) => (/--- the ruling ---/.test(c.task)
      ? had('I have it.') : 'I have it.')),
    have: on('have', () => had('I have the ruling.')),
    rule: on('rule', () => {
      ruledYet = true;
      return ruled('Draw the handle straight.', false);
    }) });
  const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true } }), {
    config: config(false), folder: { dir }, model,
    render: async ({ plan }) => {
      try { may('render'); } catch (e) {
        if (sent) noteLine(PAID);
        throw e;
      }
      const bytes = plan.includes('on the ruling') ? 'on the ruling' : 'x';
      made.push(bytes);
      return { content: bytes, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from(bytes) }] };
    } });
  return { run, calls, made };
}

/** Runs the job until it ends passed or held; other failures rerun. */
async function toEnd(w) {
  // a dropped call comes back on the clock: each rerun is 7 hours on
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  try { return await reruns(w); } finally { mock.timers.reset(); }
}

async function reruns(w) {
  for (let n = 0; n < 4; n += 1) {
    mock.timers.setTime(Date.now() + 7 * 3_600_000);
    try {
      return { end: `passed ${(await w.run()).content}`, made: w.made };
    } catch (e) {
      if (/held for the Account Manager/.test(e.message)) {
        return { end: 'held', made: w.made };
      }
      // a drop leaves the talk waiting for its clock: the next run asks
      if (!/dropped|vendor|refused the call|not confirmed|not acted on|clock/
        .test(e.message)) throw e;
    }
  }
  return { end: 'never ended', made: w.made };
}

const end = (w) => toEnd(w).catch((e) => ({ end: `${e.name}: ${e.message}`,
  made: w.made }));
const said = (at, w, got, want) => `call ${at} (${w.calls.dropped}): ${
  got.end}, made ${got.made.length} for ${want.made.length}`;

for (const [name, way] of Object.entries({
  'a make left, taken': { same: true, answer: true },
  'a make left, refused': { same: true, answer: false },
  'both makes spent': { same: false, answer: false },
})) {
  test(`made thing, ${name}: a drop at any call ends the same`, async () => {
    const clean = world(way, 0);
    const want = await toEnd(clean);
    const bad = [];
    for (let at = 1; at <= clean.calls.n; at += 1) {
      const w = world(way, at);
      const got = await end(w);
      // nothing sent is no make: the run ends as with no drop at all
      if (got.end !== want.end || got.made.length !== want.made.length) {
        bad.push(said(at, w, got, want));
      }
    }
    assert.deepEqual(bad, [], `clean: ${want.end}`);
  });

  test(`made thing, ${name}: a send that left counts as a make`, async () => {
    const clean = world(way, 0);
    await toEnd(clean);
    let renders = 0;
    const bad = [];
    for (let at = 1; at <= clean.calls.n; at += 1) {
      if (clean.calls.names[at - 1] !== 'render') continue;
      renders += 1;
      const w = world(way, at, true);
      const got = await end(w);
      // the one that left may be charged: one more buy at most, never two
      if (got.made.length > 1 || !/^(held|passed)/.test(got.end)) {
        bad.push(said(at, w, got, clean));
      }
    }
    assert.ok(renders > 0);
    assert.deepEqual(bad, []);
  });
}
