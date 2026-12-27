// The media review's taste case beside its hard one (the walks' own): a
// finding both seats call taste goes on after stop, a release or the clock.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted } from './lib/talk-rows.mjs';
import { walkFault } from './lib/talk-walk-verdict.mjs';

test('a taste finding of a media review goes on at all three ends',
  async (t) => {
    const was = [process.env.TALK_CLOCK, process.env.MEDIA_FINDING];
    process.env.TALK_CLOCK = '1';
    process.env.MEDIA_FINDING = 'taste';
    t.after(() => ['TALK_CLOCK', 'MEDIA_FINDING'].forEach((k, i) => {
      if (was[i] === undefined) delete process.env[k];
      else process.env[k] = was[i];
    }));
    const faults = [];
    for (const mode of ['stop1', 'stop2', 'late1', 'late2', 'quiet1']) {
      const why = walkFault(await planted('media-review', mode), mode);
      if (why) faults.push(`${mode}: ${why}`);
    }
    assert.deepEqual(faults, []);
  });
