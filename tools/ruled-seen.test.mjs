// A page rebuilt while the director is asked was seen by nobody: the yes
// does not act on it, and the next run looks at what is there.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { trialOf } from './lib/interaction-trial.mjs';

test('the trial does not act on a page rewritten during the look',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seen-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const frame = path.join(dir, 'f.png');
    fs.writeFileSync(frame, 'x');
    const file = path.join(dir, 'build', 'index.html');
    fs.mkdirSync(path.dirname(file));
    let during;
    let good = false;
    const c = loopConfig();
    const check = trialOf({ jobNumber: 'INT-s', order: {} }, {
      jobsRoot: dir, film: async () => [frame],
      loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
      ask: async (q) => {
        if (!q.files) {
          return { costUsd: 0, text: q.task.startsWith('Rule on')
            ? ruled('Move it.', false) : had('I have it.') };
        }
        during?.();
        return { costUsd: 0, text: good ? '{"score":95,"adjustments":[]}'
          : '{"score":60,"adjustments":[{"what":"flat","where":"press",'
            + '"rule":"idea"}]}' };
      } }, { plan: {}, behaviours: [] });
    const talk = () => JSON.parse(fs.readFileSync(path.join(dir,
      'interaction-trial', 'talks.json')))[0];
    for (let n = 1; n <= 3; n += 1) {
      fs.writeFileSync(file, `<p>page ${n}</p>`);
      await check(file);
    }
    good = true;
    fs.writeFileSync(file, '<p>the new page</p>');
    during = () => fs.writeFileSync(file, '<p>nobody saw this</p>');
    await check(file);
    assert.equal(talk().acted, undefined, 'acted on an unseen page');
    during = undefined;
    await check(file);
    assert.ok(talk().acted);
  });
