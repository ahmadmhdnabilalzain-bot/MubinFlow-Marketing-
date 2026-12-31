// A ruled talk one side never confirms holds the concept bar, the comment
// reading and the four pair beats, and no row is filed from its verdicts.
// The real roads run; the seats are stand-ins, so nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run as barRun } from './talk-probes/concept-bar.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { agentSeat } from './lib/talk-seats.mjs';
import { makerWords } from './talk-probes/version-kit.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

const REFUSES = JSON.stringify({ confirmed: false, words: 'Which line?' });
const haveOf = (silent, who) => (who === silent ? REFUSES
  : had('I have it.'));
const capped = (fn) => {
  let calls = 0;
  return async (...args) => {
    calls += 1;
    if (calls > 60) throw new Error('the calls never end');
    return fn(...args);
  };
};

for (const silent of ['creative-director', 'copywriter']) {
  test(`concept bar, ${silent} never confirms: held`, async () => {
    // two sides have the ruling: the writer's own prompt tells them apart
    const writer = (await agentSeat('copywriter')).system;
    let asked = 0;
    const over = ({ system, task }) => {
      if (!task.includes('"confirmed"')) return null;
      asked += 1;
      if (asked > 20) throw new Error('the calls never end');
      return (system === writer) === (silent === 'copywriter')
        ? REFUSES : null;
    };
    await assert.rejects(barRun({ lifts: false, stands: true, over }),
      { name: 'TalkHeld' });
  });
}

for (const silent of ['copywriter', 'account-manager']) {
  test(`comment reading, ${silent} never confirms: held`, async () => {
    const READING = JSON.stringify({ changes_piece: true,
      about_piece: ['make the photo bigger'] });
    const ask = capped(async (q) => {
      if (q.system.includes('Confirm or not')) {
        return { text: JSON.stringify({ settled: false,
          words: 'Which photo?' }) };
      }
      if (q.system.includes('you have this ruling')) {
        return { text: haveOf(silent, q.role) };
      }
      return { text: q.system.includes('Rule on')
        ? ruled('Keep it as read.', true) : READING };
    });
    await assert.rejects(readComment({ ask, model: 'm', service: 'social',
      comment: 'bigger photo',
      keep: { talks: jobTalks(), id: 'c/a1/reading' } }),
    /the reading is held/);
  });
}

const lost = (round) => ({ template: 't', round, outcome: 'lose',
  rival: { slug: 'r' }, reasons: { verdict: ['weak type'] } });


