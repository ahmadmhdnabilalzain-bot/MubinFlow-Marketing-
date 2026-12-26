// `copy-pages <order> --review` reaches the manager's seat: after three
// noes the manager rules, both say they have it, and the writer is handed
// the ruling in the manager's words. Seats are stand-ins; nothing is paid.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { named } from './talk-probes/copy-pages-named.mjs';

test('copy-pages --review: the manager rules and the writer has it',
  async (t) => {
    const asked = [];
    const { dir, done } = named((q) => asked.push(q));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    await done;
    const talk = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
      'website-copy-pages-review.json'), 'utf8')).talks[0];
    assert.equal(talk.ruler, 'managing-director');
    assert.equal(talk.stands, false);
    const ruled = asked.findIndex((q) => /"stands"/.test(q.task));
    assert.ok(ruled > 0, 'the manager was not asked');
    assert.ok(asked.slice(ruled).some((q) => q.channel !== 'copy-review'
      && `${q.system}${q.task}`.includes('Say only what is true.')),
    'the writer was not handed the ruling');
  });
