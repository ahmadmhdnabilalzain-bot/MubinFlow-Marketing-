// A chat reply corrected for its reviewer is the one the next run shows:
// a reviewer not due yet never brings the old reply back (LEDGER 5dp).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { answeredTalk } from './lib/chat-answered.mjs';
import { replyTalk } from './lib/chat-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

test('a corrected reply waits for its reviewer and is not made again',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-mend-'));
    const ctx = { dir, job: 'j', role: 'account-manager' };
    const seen = [];
    const say = async (_who, _model, _system, task) => {
      seen.push(task);
      if (seen.length === 1) {
        return '{"settled":false,"words":"Say it shorter."}';
      }
      // silent on the corrected reply, so it waits for its next time
      if (seen.length === 2) return '';
      // the reply in hand is the last thing the reviewer is shown
      return /\bshort\b/.test(task.slice(task.lastIndexOf('--- ')))
        ? '{"settled":true,"words":"This may go out."}'
        : '{"settled":false,"words":"Say it shorter."}';
    };
    let made = 0;
    const adjust = async () => {
      made += 1;
      return { text: 'short', words: 'short' };
    };
    const run = () => replyTalk({ ctx, cfg: config(false),
      book: fileTalks(path.join(dir, 'talks.json')), say,
      points: [{ what: 'shorter' }],
      adjust,
      reply: 'a long reply', words: 'a long reply' });
    await assert.rejects(run());
    assert.equal(made, 1);
    t.mock.timers.tick(10 * 60_000);
    const got = await run();
    assert.equal(made, 1, 'nothing is corrected a second time');
    assert.equal(got.text, 'short');
  });

test('a corrected answer to several messages waits the same way',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-all-'));
    const ctx = { dir, job: 'j', role: 'account-manager' };
    let asks = 0;
    const say = async (_who, _model, _system, task) => {
      asks += 1;
      if (asks === 2) return '';
      const yes = /\bshort\b/.test(task.slice(task.lastIndexOf('--- ')));
      return JSON.stringify({ answered: { m1: yes, m2: yes },
        words: yes ? 'Both are answered.' : 'Say it shorter.' });
    };
    let made = 0;
    const adjust = async () => {
      made += 1;
      return 'short';
    };
    const book = () => ({ ...fileTalks(path.join(dir, 'talks.json')),
      tag: 'abcdefabcdef', draft: { read: () => null }, order: 'j', dir });
    const run = () => answeredTalk({ ctx, cfg: config(false), book: book(),
      ids: ['m1', 'm2'], texts: ['one?', 'two?'], say, adjust,
      reply: 'a long reply' });
    await assert.rejects(run());
    assert.equal(made, 1);
    t.mock.timers.tick(10 * 60_000);
    const got = await run();
    assert.equal(made, 1, 'nothing is corrected a second time');
    assert.equal(got, 'short');
  });
