// Two previews wanted in the same words are two purchases; a run cut
// between them buys only the missing one. The real picture door; fal
// stands in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { makeImage } from './lib/preview-image.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { jobDir, withUsage } from './lib/usage.mjs';

const JOB = 'INT-kill';

test('two wanted are two bought; after a cut, the missing one only',
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-'));
    const work = path.join(root, 'work');
    seed(work);
    const env = { ...process.env };
    Object.assign(process.env, { MF_JOBS_ROOT: path.join(work, 'jobs'),
      FAL_KEY: 'stand-in',
      MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
    t.after(() => {
      process.env = env;
      fs.rmSync(root, { recursive: true, force: true });
    });
    fs.appendFileSync(path.join(jobDir(process.env.MF_JOBS_ROOT, JOB),
      'usage.jsonl'), `${JSON.stringify({ outcome: 'ok', delivered: true,
      callId: 'p1', step: 'website-preview',
      pool: { segments: [{ id: 'x' }] } })}\n`);
    const log = path.join(root, 'fal.log');
    // the take as the preview run names it: place by concept, same words
    const picture = (id) => withUsage({ job: JOB, step: 'website-preview',
      service: 'website', role: 'generation-specialist' }, () => makeImage({
      prompt: 'A 16:9 desktop shot of a browser showing the home page.',
      refs: [{ label: 'wordmark', bytes: standInPng() }], planId: 'p1',
      place: `website preview, concept ${id}, take 1`,
      work: `preview/o1/${id}/1` }, { http: fakeFal(log) }));
    const first = await picture('council-1');
    assert.equal(submits(log), 1);
    const again = await picture('council-1');
    const second = await picture('council-2');
    assert.equal(submits(log), 2, 'the missing one only');
    assert.deepEqual(again.png, first.png);
    assert.notDeepEqual(second.png, first.png);
  });
