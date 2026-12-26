// A run of the bar step dies at any file write: reruns buy no more than a
// run that never died, and what is held keeps its row. Stand-in seats.
import './lib/open-hold-for-tests.mjs';
import './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import './lib/ts-load.mjs';
import { barCompareStep } from './lib/sector-bar-step.mjs';
import { deps, judge, put, read, world }
  from './lib/sector-bar-step-testkit.mjs';
import { walked } from './lib/kill-writes-testkit.mjs';

const TICKS = 12;

/** `said`: what the ruler says of a ruled build. */
function site(said) {
  const w = world();
  w.bought = 0;
  const maker = async () => {
    w.bought += 1;
    put(path.join(w.dir, 'build', 'index.html'),
      `<!doctype html><p>${w.bought}</p>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.bought}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
  const flow = { main: async ([, file, rec]) => {
    const next = `${file}.new`;
    fs.writeFileSync(next, JSON.stringify({ ...read(file),
      records: [...read(file).records, read(rec)] }));
    fs.renameSync(next, file);
  } };
  const seat = () => {
    const base = judge(0);
    return async (q) => {
      const say = (text) => ({ model: 'claude-opus-5-6', costUsd: 0, text });
      if (q.step === 'talk' && q.task.includes('Having seen the changed')) {
        if (said === 'silent') return say('');
        return say(JSON.stringify({ settled: said === 'yes',
          words: 'The type is still small.' }));
      }
      if (q.step === 'talk' && q.task.includes('"stands"')
        && said === 'ruler-throws') throw new Error('the line is down');
      return base(q);
    };
  };
  w.run = () => barCompareStep({ file: w.file, jobNumber: 'J1', maker, flow,
    deps: deps(w, seat()) });
  w.rows = () => (read(w.file).approvals ?? []).filter((r) =>
    r.kind === 'held' && r.seat !== 'film-producer'
    && r.matter.includes('/web-developer/'));
  return w;
}

async function killed(said, at) {
  const w = site(said);
  const writes = await walked(at, TICKS, () => w.run());
  return { writes, got: { bought: w.bought, rows: w.rows().length } };
}

for (const said of ['no', 'silent', 'yes', 'ruler-throws']) {
  test(`bar killed at any write, the ruler answering ${said}`, async () => {
    const clean = await killed(said, 0);
    const { bought } = clean.got;
    assert.deepEqual(clean.got,
      { bought: { no: 4, silent: 3, yes: 3, 'ruler-throws': 2 }[said],
        rows: 1 });
    const bad = [];
    for (let at = 1; at <= clean.writes; at += 1) {
      const { got } = await killed(said, at);
      if (got.bought > bought || got.rows !== 1) {
        bad.push(`write ${at}: bought ${got.bought} rows ${got.rows}`);
      }
    }
    assert.deepEqual(bad, [], `${clean.writes} writes`);
  });
}
