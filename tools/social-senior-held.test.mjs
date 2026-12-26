// What the senior seat holds on a talk it says is held, so that the order
// makes nothing again (packages/worker-service social-order-make).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const w = { kind: 'reel', day: '2027-01-04', platform: 'instagram',
  caption: { en: 'One.' }, seat: 'copywriter', motion: { family: 'type',
    component: 'headline', props: { text: 'One team.', color: '#000' } } };

// the manager rules; the side that must confirm never does
const ask = async (i) => {
  if (i.kind === 'rule') return { stands: false, words: 'Cut it.' };
  if (i.kind === 'have') return { confirmed: false, words: 'Cut what?' };
  return standInTalk(i);
};

function seam(seat) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
  return seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-x',
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat, repair: async () => w },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => jobs,
    talkAsk: ask, written: () => w,
    briefOf: async () => ({ languages: ['en'] }),
    langsOf: async () => ['en'], gated: async (_c, _o, x) => x,
    asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x,
    designed: async (_c, _o, x) => x, keep: async () => {},
    redesign: async (_c, _o, _i, _w, _was, p) => p }).senior;
}
const post = { id: 'p1', caption: w.caption, files: [] };

test('a piece the approval holds says held', async () => {
  const senior = seam(async () => ({ ok: false, reasons: ['once more'] }));
  const got = await senior('c', 'o', post);
  assert.equal(got.ok, false);
  assert.equal(got.held, true);
});

test('a piece that passes says nothing of a hold', async () => {
  const got = await seam(async () => SEAT_YES)('c', 'o', post);
  assert.equal(got.ok, true);
  assert.equal(got.held, undefined);
});
