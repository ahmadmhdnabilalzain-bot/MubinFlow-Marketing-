import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkRelease } from './lib/release.mjs';

const AGENTS = new Set(['boss', 'worker']);
const ARTS = new Set(['plan']);
const cls = (o = {}) => ({
  id: 'draft-work', what: 'draft', owner: 'worker', kind: 'internal',
  level0: 'alone', level1: 'alone', level2: 'alone', standing: null,
  from: ['x.md'], ...o,
});
const good = () => ({
  default: 1,
  classes: [cls()],
  standingReleases: [{ id: 'calendar', name: 'Calendar', owner: 'worker',
    basedOn: 'plan', mustState: ['limits', 'owner', 'end date'],
    fromLevel: 1 }],
  never: [{ id: 'no-price', what: 'a price', from: ['x.md'] }],
});
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rel-'));
fs.writeFileSync(path.join(root, 'x.md'), 'x\n');
const run = (fn) => {
  const rp = good();
  fn(rp);
  return checkRelease(rp, AGENTS, ARTS, root);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);
const outward = (o) => cls({ id: 'post', kind: 'public',
  level0: 'person', level1: 'person', level2: 'person', ...o });

test('a consistent policy passes', () => {
  assert.deepEqual(run(() => {}), []);
});

test('an owner that is not an agent fails', () => {
  has(run((r) => { r.classes[0].owner = 'ghost'; }), 'owner "ghost"');
});

test('a standing that is not a standing release fails', () => {
  has(run((r) => {
    r.classes[0].standing = 'nope';
  }), 'standing "nope"');
});

test('an outward kind alone at level 0 fails', () => {
  has(run((r) => { r.classes = [outward({ level0: 'alone' })]; }),
    'level0 "alone"');
});

test('an outward kind alone at level 1 fails', () => {
  has(run((r) => { r.classes = [outward({ level1: 'alone' })]; }),
    'level1 "alone"');
});

test('an outward kind alone at level 2 fails', () => {
  has(run((r) => { r.classes = [outward({ level2: 'alone' })]; }),
    'level2 "alone"');
});

test('a level value outside the list fails', () => {
  has(run((r) => { r.classes[0].level2 = 'maybe'; }), 'level2 "maybe"');
});

test('level 0 cannot be standing', () => {
  has(run((r) => { r.classes[0].level0 = 'standing'; }),
    'level0 "standing"');
});

test('an unknown kind fails', () => {
  has(run((r) => { r.classes[0].kind = 'odd'; }), 'kind "odd"');
});

test('a duplicate class id fails', () => {
  has(run((r) => { r.classes.push(cls()); }), 'duplicate id');
});

test('a duplicate standing release id fails', () => {
  has(run((r) => { r.standingReleases.push(r.standingReleases[0]); }),
    'duplicate id');
});

test('a duplicate never id fails', () => {
  has(run((r) => { r.never.push(r.never[0]); }), 'duplicate id');
});

test('a from path that does not exist fails', () => {
  has(run((r) => { r.classes[0].from = ['gone.md']; }),
    'from "gone.md"');
});

test('a class with no from fails', () => {
  has(run((r) => { r.classes[0].from = []; }), 'no from');
});

test('a never rule with a missing from path fails', () => {
  has(run((r) => { r.never[0].from = ['gone.md']; }), 'from "gone.md"');
});

test('basedOn must be an artifact or null', () => {
  has(run((r) => { r.standingReleases[0].basedOn = 'ghost'; }),
    'basedOn "ghost"');
  assert.deepEqual(run((r) => { r.standingReleases[0].basedOn = null; }),
    []);
});

test('a standing release owner must be an agent', () => {
  has(run((r) => { r.standingReleases[0].owner = 'ghost'; }),
    'owner "ghost"');
});

test('a standing release must state its owner and end date', () => {
  has(run((r) => { r.standingReleases[0].mustState = ['end date']; }),
    'mustState lacks "owner"');
  has(run((r) => { r.standingReleases[0].mustState = ['owner']; }),
    'mustState lacks "end date"');
  assert.deepEqual(run((r) => {
    r.standingReleases[0].mustState = ['owner', 'end date'];
  }), []);
});

test('fromLevel must be 1 or 2', () => {
  has(run((r) => { r.standingReleases[0].fromLevel = 3; }),
    'fromLevel 3');
});

test('a standing level needs a standing release', () => {
  has(run((r) => { r.classes[0].level2 = 'standing'; }),
    'needs a standing release');
});

test('a standing level before the release starts fails', () => {
  has(run((r) => {
    r.standingReleases[0].fromLevel = 2;
    r.classes = [outward({ level1: 'standing', standing: 'calendar' })];
  }), 'standing release "calendar" starts at level 2');
});

test('a protective class must be alone at every level', () => {
  has(run((r) => {
    r.classes = [cls({ id: 'stop', kind: 'protective', level1: 'person' })];
  }), 'protective is level1 "person"');
  assert.deepEqual(run((r) => {
    r.classes = [cls({ id: 'stop', kind: 'protective' })];
  }), []);
});

test('owner "all" is accepted', () => {
  assert.deepEqual(run((r) => { r.classes[0].owner = 'all'; }), []);
});

test('the default level must be 0, 1 or 2', () => {
  has(run((r) => { r.default = 5; }), 'default level');
});
