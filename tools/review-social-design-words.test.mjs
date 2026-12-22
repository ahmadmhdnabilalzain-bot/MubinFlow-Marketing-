// Review of what is said to the writer and the designer: a loose answer
// never crashes a check, and no fault or request is lost on the way.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ideaFaults, questionedFaults } from './lib/social-idea.mjs';
import { strangerFaults, strangerReader }
  from './lib/social-stranger.mjs';
import { designerNotes } from './lib/social-order-design.mjs';
import { socialSeams } from './lib/social-order-seams.mjs';
import { standInDoc } from './lib/social-layout-standin.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const scene = { who: 'a', moment: 'b', trouble: 'c' };

test('things that are not a list are a fault, never a crash', () => {
  for (const things of [{ thing: 'lamp' }, 'a lamp', 3]) {
    const campaign = { scene, question: 'q', things };
    assert.match(ideaFaults(campaign).join(), /campaign.things/);
    assert.deepEqual(questionedFaults('why the lamp?', { campaign }), []);
  }
});

test('a stranger who names one puzzle as a line is still heard', () => {
  const out = strangerFaults({ about: 'keys', puzzling: 'the lamp' });
  assert.match(out.join(), /could not explain: the lamp/);
});

test('a stranger is told what a cover of screens shows, not its ids',
  async () => {
    let task = '';
    await strangerReader(async (c) => { task = c.task;
      return { text: '{}' }; })({ w: {
      picture: 'product: broker-quotes, client-claims, broker-home' } });
    assert.doesNotMatch(task, /broker-quotes/);
    assert.match(task, /real cards of its screens/);
  });

test('a doubt is about the sentence it is in, not the whole answer', () => {
  const w = { campaign: { things: [{ thing: 'keys' },
    { thing: 'a lamp' }] } };
  const out = questionedFaults('Why the lamp? Keep the keys.', w);
  assert.equal(out.length, 1, out.join());
  assert.match(out[0], /the lamp/);
});

test('the director\'s faults never push the client\'s ask out', () => {
  const n = designerNotes(['the head is cut'], 'a warmer room');
  assert.match(n, /the head is cut/);
  assert.match(n, /a warmer room/);
});

test('a repaired piece is laid out again knowing why', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'review-words-'));
  const w = { kind: 'post', platform: 'instagram', day: '2026-12-21',
    picture: 'a calm desk', caption: { en: 'One idea.' },
    design: { copy: { en: { headline: 'One clear idea' } } } };
  const dir = path.join(base, 'pieces', 'c', 'o');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'p1.json'), JSON.stringify(w));
  fs.writeFileSync(path.join(dir, 'p1.png'), standInPng(64));
  const tasks = [];
  const seams = socialSeams({ base, job: 'j', jobsRoot: base,
    platform: 'instagram', agents: { repair: async () => w },
    briefOf: async () => ({ business: 'S', sector: 'x', goals: 'y',
      tone: 'z' }),
    designer: async (a) => { tasks.push(a.task);
      return JSON.stringify(standInDoc(1)); } });
  await seams.repair('c', 'o', { id: 'p1', caption: w.caption,
    standIn: true, files: ['p1.png'] }, ['the picture crowds the words']);
  assert.match(tasks.join(), /the picture crowds the words/);
});
