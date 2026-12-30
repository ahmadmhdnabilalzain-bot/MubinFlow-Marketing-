// A catch round a seat call that makes a value of the error turns a silent
// seat, a refused key or a held draft into an answer or a failed try. Each
// one that asks nothing of the error stands below with what it does; any
// other is red, and so is a line here that no longer has its catch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { seatCatches } from './lib/silent-catch.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const PACKAGES = ['marketing', 'runner', 'worker-service', 'host-prod'];
const M = 'marketing/src/marketing/services';

const ALLOWED = {
  [`${M}/flagger-text.ts {env.ports.classifier.classify}`]:
    'no reading is "unanswered": the message is held for a person',
  [`${M}/intake-sort-screen.ts {classifier.classify}`]:
    'no reading is "not routine": the message goes to a person',
  [`${M}/floor-guide.ts {q.m.ask}`]:
    'throws on a refused key and a held call; else spends the budget',
  [`${M}/floor-guide.ts {drafted}`]: 'the run is held with the reason',
  [`${M}/floor-guide.ts {talks.answeredIds}`]:
    'the run is held with the reason',
  [`${M}/intake-chat-core.ts {d.reviewer}`]:
    'the error is kept whole and handed back as `fault`',
  [`${M}/orchestrator-run.ts {p.runner.run}`]:
    'the run is refused with the runner\'s words',
  [`${M}/support-asked.ts {draft}`]:
    'throws on a held and a refused call; else a failed answer',
  [`${M}/talks-d.ts {decided}`]:
    'a held call and a refused key are said by name; else not moved',
  [`${M}/talks-n.ts {judged}`]:
    'only an unread record is caught; every other error is thrown on',
  [`${M}/talks-wake.ts {ask}`]: 'listed as failed with the words',
  [`${M}/toolhost-check.ts {answer}`]: 'the check says it did not finish',
  [`${M}/worker-carry.ts {call}`]: 'a platform\'s answer, no seat',
  'runner/src/sorter.ts {ask}': 'the sorter is said to be unavailable',
  'runner/src/tools.ts {d.host.call}': 'our own tool host, no seat',
  'worker-service/src/ads-listen.ts {makeDigest}':
    'the week is tried again; no reader is joined in production',
  'worker-service/src/order-close.ts {answeredRows}':
    'reads our own rows, no seat; the debt is kept and tried again',
  'worker-service/src/stops.ts {askClient}':
    'our own message to the client, no seat',
  'host-prod/src/ads-doors.ts {askOf}': 'builds the door, asks nothing',
  'host-prod/src/ads-doors.ts {decideOf}': 'builds the door, asks nothing',
  'host-prod/src/runner-wiring.ts {askOf}': 'builds the door, asks nothing',
};

const sources = (dir) => fs.readdirSync(dir, { recursive: true })
  .filter((f) => /\.ts$/.test(f))
  .map((f) => path.join(dir, f));

const found = () => PACKAGES.flatMap((p) => sources(
  path.join(ROOT, 'packages', p, 'src')).flatMap((file) => seatCatches(
  path.relative(path.join(ROOT, 'packages'), file),
  fs.readFileSync(file, 'utf8'))));

const planted = (name) => `async function f(d) {
  try { return await d.${name}(); } catch (e) { return null; }
}`;

test('planted: a catch round a seat call in each package is seen', () => {
  for (const [p, name] of [['marketing', 'reviewer.ask'],
    ['runner', 'runner.run'], ['worker-service', 'draft'],
    ['host-prod', 'ports.read']]) {
    assert.equal(seatCatches(`${p}/x.ts`, planted(name)).length, 1, p);
  }
  assert.equal(seatCatches('a.ts', 'd.draft().catch(() => 0);').length, 1);
});

test('planted: one that asks what was thrown is not', () => {
  assert.deepEqual(seatCatches('a.ts', 'd.draft().catch((e) => {\n'
    + '  if (noTry(e)) throw e; return 0; });'), []);
  assert.deepEqual(seatCatches('a.ts',
    'try { d.ask(); } catch (e) { log(e); throw e; }'), []);
});

test('no catch round a seat call stands unlisted', () => {
  assert.deepEqual(found().filter((k) => !(k in ALLOWED)), []);
});

test('no listed catch has gone', () => {
  const now = new Set(found());
  assert.deepEqual(Object.keys(ALLOWED).filter((k) => !now.has(k)), []);
});
