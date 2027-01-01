// Every caller that can write more than one piece under one step names
// the piece (pieceId), or a later piece would replace an earlier one's
// open talk. The walk reads each loop in tools/lib that asks a seat.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sources, treeOf } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const ASKS = new RegExp('^(claudeAsk|ask|askSeat|asTalk|say|seat|sayAs|'
  + 'seatJson|rewrite|clearly|askOrSilent|askUntil)$');
const LOOPS = /^(For(Of|In)?|While)Statement$/;

/** Loops that ask again about one piece only: retries and rounds. */
const ONE_PIECE = ['adjust-check', 'app-look/build', 'approval-asks',
  'cast-of', 'cd-judge', 'contact-talk',
  'gen-loop-answer', 'lettering-pick', 'lift-ask', 'live-run-exec',
  'logo-adjust', 'logo-correct', 'logo-routes', 'opening-talk',
  'people-judge', 'people-read', 'unread-ask',
  'opening-look', 'site-return-talk', 'site-ruled',
  'site-seat', 'site-used-asks',
  'social-buyer', 'social-buyer-profile',
  'social-stranger',
  'social-directions', 'social-ideas-first', 'social-rehearsal',
  'strategy-statements', 'talk-content',
  // its loops go over the two sides of one talk
  'talk-ruling',
  'unread-ask',
  'visit/agent/push'].map((n) => `tools/lib/${n}.mjs`);

const kids = (n) => Object.values(n).flat()
  .filter((c) => typeof c?.type === 'string');

/** True where a loop of `text` asks a seat. */
function loopAsks(text, file) {
  let yes = false;
  const walk = (n, inLoop) => {
    const name = n.callee?.name ?? n.callee?.property?.name ?? '';
    if (inLoop && n.type === 'CallExpression' && ASKS.test(name)) yes = true;
    const mapped = /^(map|flatMap|forEach)$/.test(name);
    kids(n).forEach((c) => walk(c, inLoop || LOOPS.test(n.type)
      || (mapped && /Function/.test(c.type))));
  };
  walk(treeOf(text, file), false);
  return yes;
}

const unnamed = (file, text) => loopAsks(text, file)
  && !ONE_PIECE.includes(file) && !text.includes('pieceId');

test('every multi-piece caller names its piece', () => {
  const found = sources(path.join(ROOT, 'tools/lib'))
    .filter((f) => !/test|testkit|standin/.test(f))
    .map((f) => path.relative(ROOT, f))
    .filter((f) => unnamed(f, fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(found, []);
});

test('a planted caller with no pieceId is found', () => {
  const planted = 'for (const p of pages) { await ask(p); }';
  assert.ok(unnamed('tools/lib/x.mjs', planted));
  assert.ok(!unnamed('tools/lib/x.mjs', `${planted} // pieceId`));
});

test('the listed one-piece files still ask in a loop', () => {
  assert.deepEqual(ONE_PIECE.filter((f) => !loopAsks(fs.readFileSync(
    path.join(ROOT, f), 'utf8'), f)), []);
});
