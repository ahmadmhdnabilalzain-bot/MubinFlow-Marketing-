// parity-scene-bind (T33b, T34b): colour variables, variants, a clock
// and audio on scene-variables; mouse move, stages, breakpoints and
// scrub on scene-events. Orders place them through the assembler, a bad
// order is refused in words, and the page adapters are exercised on the
// package code the page runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { stageFaults } from './lib/web-runtime/stage/checks.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wsb-'));
const mount = (id, props, inner = '<p>Text</p>') =>
  `<div data-mf-block="${id}" data-mf-props='${JSON.stringify(props)}'>`
  + `${inner}</div>`;
const page = (...m) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + `<title>T</title></head><body><h1>Hi</h1>${m.join('\n')}</body></html>`;
const run = (...m) => assemble(page(...m), { dir: tmp(), files: [] });
// refused on a page; its own value checks still name each mistake
const own = async (props, inner = '<p>Text</p>') => (await stageFaults(
  { id: 'scene-variables' }, props, inner, [], {})).join(' | ');
const REFUSED = /scene-variables: it cannot be placed on a client page/;
const say = async (...m) => (await run(...m)).faults?.join(' | ') ?? '';
const V = [{ name: 'tint', kind: 'colour', colour: '#aa8855' },
  { name: 'glow', kind: 'number', min: 0, max: 2, default: 1 }];
const vars = (o = {}) => mount('scene-variables',
  { variables: V, ...o });
const ev = (s) => mount('scene-events', { specs: [s] });

test('the catalogue offers all eight events and the new variable parts',
  () => {
    const b = Object.fromEntries(catalogue());
    const kinds = b['scene-events'].props.properties.specs.items
      .properties.kind.enum;
    assert.equal(kinds.length, 8);
    for (const k of ['mouseMove', 'stages', 'breakpoints', 'scrub'])
      assert.ok(kinds.includes(k), k);
    const p = b['scene-variables'].props.properties;
    for (const k of ['variants', 'drives', 'map', 'source', 'period'])
      assert.ok(p[k], k);
  });

test('page variables are refused, having no shader block to drive, as is '
  + 'a shader drawn by code', async () => {
  const o = { variants: [{ name: 'night', set: [{ variable: 'tint',
    value: '#112233' }, { variable: 'glow', value: '0.4' }] }],
  variant: 'night' };
  assert.match(await say(vars(o)), REFUSED);
  assert.match(await say(mount('shader-aurora', {}, '<p>Hero</p>'),
    vars(o)), /shader-aurora: refused, its shader draws an aurora/);
});

test('colour, variant, map and source mistakes are refused in words',
  async () => {
    const own2 = (more) => own({ variables: V, ...more });
    const one = (variable, value) => ({ variants: [{ name: 'a',
      set: [{ variable, value }] }] });
    const map = (variable, setting) => [{ variable, setting }];
    assert.match(await own2(one('tint', 'red')), /needs a colour like/);
    assert.match(await own2(one('nope', '1')), /not a variable/);
    assert.match(await own2({ drives: 'shader-aurora',
      map: map('tint', 'intensity') }), /cannot drive intensity/);
    assert.match(await own2({ drives: 'env-scene',
      map: map('glow', 'intensity') }), /is not a shader block/);
    assert.match(await own2({ map: map('glow', 'intensity') }),
      /name the shader block/);
    assert.match(await own2({ source: 'clock' }),
      /"sourceVariable" must name a number variable/);
    assert.match(await own2({ source: 'clock', sourceVariable: 'tint' }),
      /must name a number variable/);
  });

test('audio needs a visible toggle and is refused without one', async () => {
  const props = { source: 'audio', sourceVariable: 'glow' };
  assert.match(await own({ variables: V, ...props }), /needs a visible toggle/);
  const bare = '<button data-mf-audio></button>';
  const worded = '<button type="button" data-mf-audio>Sound</button>';
  assert.equal(await own({ variables: V, ...props }, worded), '');
  assert.match(await own({ variables: V, ...props }, bare),
    /needs a visible toggle/);
});

test('the new events are placeable', async () => {
  const base = { param: 'amount', from: 0, to: 1, duration: 300 };
  const r = await run(
    ev({ ...base, kind: 'mouseMove', axis: 'y', touch: 'track' }),
    ev({ ...base, kind: 'stages', steps: [
      { name: 'in', at: 0, duration: 300, to: 1 },
      { name: 'out', at: 900, duration: 300, to: 0 }], loopMs: 3000 }),
    ev({ ...base, kind: 'breakpoints', rules: [
      { name: 'wide', minWidth: 900, value: 1 }] }),
    ev({ ...base, kind: 'scrub', frames: 12, mode: 'trail' }));
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});

test('event mistakes are refused with the package own reason', async () => {
  const b = { param: 'amount', from: 0, to: 1, duration: 300 };
  assert.match(await say(ev({ ...b, kind: 'stages' })),
    /give at least one step/);
  assert.match(await say(ev({ ...b, kind: 'stages', steps: [
    { name: 'a', at: 500, duration: 10, to: 1 },
    { name: 'b', at: 100, duration: 10, to: 0 }] })),
  /starts out of order/);
  assert.match(await say(ev({ ...b, kind: 'breakpoints' })),
    /give at least one rule/);
  assert.match(await say(ev({ ...b, kind: 'scrub', frames: 1 })),
    /2 or more whole frames/);
  assert.match(await say(ev({ ...b, kind: 'mouseMove', touch: 'drag' })),
    /touch is one of ignore, track/);
});
