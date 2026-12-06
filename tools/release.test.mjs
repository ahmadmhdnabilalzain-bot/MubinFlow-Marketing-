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
  person: null, inProduct: true,
  from: ['x.md'], ...o,
});
const good = () => ({
  default: 1,
  classes: [cls()],
  standingReleases: [{ id: 'calendar', name: 'Calendar', owner: 'worker',
    basedOn: 'plan', mustState: ['platforms', 'slots', 'owner', 'end date'],
    fromLevel: 1, inProduct: false }],
  never: [{ id: 'no-price', what: 'a price', person: 'operator',
    from: ['x.md'] }],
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
  level0: 'person', level1: 'person', level2: 'person',
  person: 'client', ...o });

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
    r.classes = [cls({ id: 'stop', kind: 'protective', level1: 'person',
      person: 'client' })];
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

const shown = (o) => cls({ id: 'tell', kind: 'shown-to-client', ...o });

test('shown-to-client alone at every level passes', () => {
  assert.deepEqual(run((r) => { r.classes = [shown()]; }), []);
});

test('shown-to-client is not an outward kind', () => {
  assert.deepEqual(run((r) => {
    r.classes = [shown({ level0: 'alone' })];
  }), []);
});

test('shown-to-client asking a person fails', () => {
  has(run((r) => { r.classes = [shown({ level1: 'person',
    person: 'client' })]; }), 'shown-to-client is not alone');
});

test('shown-to-client with a person fails', () => {
  has(run((r) => { r.classes = [shown({ person: 'client' })]; }),
    'all cells are alone but person is "client"');
});

test('shown-to-client naming a standing release fails', () => {
  has(run((r) => {
    r.classes = [shown({ standing: 'calendar' })];
  }), 'shown-to-client names a standing release');
});

test('sent-to-client alone at a level still fails', () => {
  has(run((r) => {
    r.classes = [outward({ kind: 'sent-to-client', level2: 'alone' })];
  }), 'sent-to-client is level2 "alone"');
});

test('person is required, and must be client, operator or null', () => {
  has(run((r) => { delete r.classes[0].person; }), 'person "undefined"');
  has(run((r) => { r.classes = [outward({ person: 'boss' })]; }),
    'person "boss"');
});

test('a class that asks a person needs one named', () => {
  has(run((r) => { r.classes = [outward({ person: null })]; }),
    'person is null');
});

test('a class that is alone everywhere names no person', () => {
  has(run((r) => { r.classes[0].person = 'client'; }),
    'all cells are alone but person');
});

test('inProduct must be true or false on a class', () => {
  has(run((r) => { delete r.classes[0].inProduct; }), 'inProduct');
});

test('inProduct must be true or false on a standing release', () => {
  has(run((r) => { delete r.standingReleases[0].inProduct; }),
    'standing release calendar: inProduct');
});

test('a never item needs a person', () => {
  has(run((r) => { r.never[0].person = null; }), 'never no-price: person');
  has(run((r) => { delete r.never[0].person; }), 'never no-price: person');
});

const named = (o) => outward({ id: 'launch', level2: 'standing',
  standing: 'calendar', ...o });

test('a class may name a standing release another agent holds', () => {
  assert.deepEqual(run((r) => {
    r.standingReleases[0].fromLevel = 2;
    r.standingReleases[0].owner = 'boss';
    r.standingReleases[0].inProduct = true;
    r.classes = [named()];
  }), []);
});

test('a class in the product needs a standing release in it', () => {
  has(run((r) => {
    r.standingReleases[0].fromLevel = 2;
    r.classes = [named()];
  }), 'in product but standing release "calendar" is not');
  assert.deepEqual(run((r) => {
    r.standingReleases[0].fromLevel = 2;
    r.standingReleases[0].inProduct = true;
    r.classes = [named()];
  }), []);
});

test('a class outside the product may name any standing release', () => {
  assert.deepEqual(run((r) => {
    r.standingReleases[0].fromLevel = 2;
    r.classes = [named({ inProduct: false })];
  }), []);
});

test('a standing release in the product must be used', () => {
  has(run((r) => { r.standingReleases[0].inProduct = true; }),
    'no class names it');
});

test('a standing release outside the product may be unused', () => {
  assert.deepEqual(run(() => {}), []);
});

test('a never item may be done by no-one', () => {
  assert.deepEqual(run((r) => { r.never[0].person = 'no-one'; }), []);
  has(run((r) => { r.never[0].person = 'boss'; }), 'client, operator or');
});

test('a class naming a standing release has a standing cell', () => {
  has(run((r) => {
    r.classes = [outward({ standing: 'calendar' })];
  }), 'no cell is standing');
});

const scoped = (kind, o = {}) => (r) => {
  r.standingReleases[0].fromLevel = 2;
  r.standingReleases[0].inProduct = true;
  r.standingReleases[0].mustState = ['platforms', 'slots', 'owner',
    'end date'];
  Object.assign(r.standingReleases[0], o);
  r.classes = [named({ kind })];
};

test('a public or paid release states platforms and an item', () => {
  for (const kind of ['public', 'paid']) {
    assert.deepEqual(run(scoped(kind)), []);
    has(run(scoped(kind, { mustState: ['slots', 'owner', 'end date'] })),
      'states no platform');
    has(run(scoped(kind, { mustState: ['platforms', 'owner', 'end date'] })),
      'states no item');
  }
});

test('other kinds, and classes outside the product, are not held to it', () => {
  const bare = { mustState: ['owner', 'end date'] };
  assert.deepEqual(run(scoped('live-change', bare)), []);
  assert.deepEqual(run(scoped('sent-to-people', bare)), []);
  assert.deepEqual(run((r) => {
    scoped('paid', bare)(r);
    r.classes[0].inProduct = false;
  }), []);
});
