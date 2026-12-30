// While a ruling waits to be acted on, nothing new opens on that matter:
// the next run acts on the ruling on record, however the reply is worded.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { replyBook } from './lib/chat-book.mjs';
import { replyTalk } from './lib/chat-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { judgeTalk } from './lib/judge-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { settle } from './lib/talks.mjs';

const open = '{"settled":false,"words":"Still long."}';
const acts = (t) => t.turns.filter((x) => x.kind === 'event'
  && /New work came|Cut/.test(x.text)).length;

test('chat: a crash in the act, then other words: one talk, acted once',
  async (t) => {
    // a broken call is due again on the clock, ten minutes on
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    t.after(() => mock.timers.reset());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'due-'));
    const ctx = { dir, job: 'j', role: 'account-manager' };
    const say = async (_who, _model, system, task) => {
      // shown the ruled reply, the reviewer takes it
      if (/"reply":"short"/.test(task)) {
        return '{"settled":true,"words":"Taken."}';
      }
      if (/you have this ruling/.test(system)) return had('I have it.');
      return /^Rule on/.test(system) ? ruled('Say it shorter.', false)
        : open;
    };
    let lost = true;
    const run = (words, reply) => replyTalk({ ctx, cfg: config(false),
      book: replyBook(ctx, 'ask'), points: [{ what: 'shorter' }], words,
      reply, say, adjust: async () => {
        if (lost && /shorter/.test(words + reply)
          && replyBook(ctx, 'ask').talks[0]?.ruler) {
          lost = false;
          throw new Error('lost in the act');
        }
        return { words: 'Made it shorter.', text: 'short' };
      } });
    await assert.rejects(run('I made it shorter.', 'shorter one'),
      /lost in the act/);
    mock.timers.setTime(Date.now() + 11 * 60_000);
    const out = await run('Here is another go.', 'quite another reply');
    const { talks } = replyBook(ctx, 'ask');
    assert.equal(talks.length, 1);
    assert.equal(out.text, 'short');
    assert.equal(acts(talks[0]), 1);
    assert.ok(talks[0].acted);
  });

const spec = (over = {}) => ({ id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: false, words: 'Still not.' }),
  material: () => 'the draft',
  again: async () => 'v2', rule: async () => ruled('Cut it.', false),
  have: async () => had('I have it.'), ...over });
const lose = async () => { throw new Error('lost in the act'); };

test('a new version does not open a talk over a ruling not acted on',
  async () => {
    const talks = jobTalks();
    await assert.rejects(settle(talks, spec({ act: lose })), /lost/);
    await settle(talks, spec({ answer: 'other words', about: 'other',
      act: async () => 'Cut.' }));
    assert.equal(talks.length, 1);
    assert.equal(acts(talks[0]), 0);
    assert.ok(talks[0].acted);
  });

test('a judged piece acts on the ruling on record before a new talk',
  async () => {
    const talks = jobTalks();
    const up = { material: () => 'the draft',
      rule: spec().rule, have: spec().have, act: null };
    const judged = (over) => judgeTalk(talks, { base: 'j/1', channel: 'x',
      opener: 'creative-director', answerer: 'copywriter', about: 'the words',
      look: spec().read, remake: async () => ({ event: 'Made again.' }),
      up, ...over });
    await judged();
    const [t] = talks;
    delete t.stopped;
    await judged({ reopen: true });
    assert.equal(talks.length, 1);
    assert.ok(talks[0].stopped);
    assert.equal(talks[0].acted, undefined);
  });

test('a call that only opens a talk never marks its ruling as acted',
  async () => {
    const talks = jobTalks();
    await assert.rejects(settle(talks, spec({ act: lose })), /lost/);
    await settle(talks, { id: 'k1', channel: 'x', read: async () => null,
      opener: 'creative-director', answerer: 'copywriter' });
    assert.equal(talks[0].acted, undefined, 'no maker was there to act');
    await settle(talks, spec({ act: async () => 'Cut.' }));
    assert.ok(talks[0].acted);
  });

test('a call that only opens a talk leaves a ruling still to be asked',
  async () => {
    const talks = jobTalks();
    await assert.rejects(settle(talks, spec({ rule: lose })), /lost/);
    assert.ok(talks[0].ruler);
    await settle(talks, { id: 'k1', channel: 'x', read: async () => null,
      opener: 'creative-director', answerer: 'copywriter' });
    assert.equal(talks[0].turns.filter((x) => x.kind === 'ruling').length, 0);
  });
