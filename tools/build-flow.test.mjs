import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Flow, AnchorPool, flowLines } from './lib/build-flow.mjs';
import { nodeLines, WIDTH } from './lib/build-yaml.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { parse } = createRequire(
  path.join(ROOT, 'packages/runner/package.json'))('yaml');

const LONG = 'a long sentence that has to fold over several lines of the '
  + 'file because it is far wider than the eighty characters allowed';
const WORDS = ['alpha-one', 'beta-two', 'gamma-three', 'delta-four',
  'epsilon-five', 'zeta-six', 'eta-seven', 'theta-eight', 'iota-nine'];

// The YAML text of `{ schema: value }` written as the generator does.
function written(values) {
  const pool = new AnchorPool(values);
  const tools = values.map((v, i) => ({ name: `t${i}`,
    input_schema: new Flow(v, pool) }));
  return nodeLines({ tools }, 0);
}

test('flow lines parse back to the same value and fit the width', () => {
  const value = { type: 'object', required: ['a', 'b'],
    properties: { a: { type: 'string', enum: WORDS, description: LONG },
      'odd key': { type: 'integer', minimum: 1, const: 'yes' },
      b: { type: 'string', pattern: '^[a-z]+\\d$', default: '1e3' } },
    additionalProperties: false, nothing: null, list: [] };
  const lines = written([value]);
  assert.ok(lines.every((l) => l.length <= WIDTH), lines.join('\n'));
  assert.ok(lines.length > 3);
  assert.deepStrictEqual(parse(lines.join('\n')).tools[0].input_schema,
    value);
});

test('a repeated part is written once and shared by an anchor', () => {
  const part = { type: 'string', enum: WORDS };
  const values = [{ x: part, y: part }, { z: part }];
  const text = written(values).join('\n');
  assert.equal(text.match(/&s1 /g).length, 1);
  assert.equal(text.match(/\*s1/g).length, 2);
  const got = parse(text).tools.map((t) => t.input_schema);
  assert.deepStrictEqual(got, values);
});

test('a part used only inside a repeated parent gets no anchor', () => {
  const inner = { type: 'string', enum: WORDS };
  const outer = { kind: 'wrapper', inner };
  const text = written([{ a: outer }, { b: outer }]).join('\n');
  assert.ok(!text.includes('&s2'));
  assert.deepStrictEqual(
    parse(text).tools.map((t) => t.input_schema),
    [{ a: outer }, { b: outer }]);
});

test('words that YAML would read as other types stay quoted', () => {
  const value = { enum: ['yes', 'no', 'null', 'true', '1', 'on', 'x y'] };
  const lines = flowLines('k:', new AnchorPool([value]).text(value), 2);
  assert.deepStrictEqual(parse(lines.join('\n')).k, value);
});

// parts that repeat inside parts that repeat: aliases of aliases multiply
// and the reader refuses the file, so a written file must still parse
test('nested repeats parse at the reader\'s own alias limit', () => {
  const point = { type: 'object', description: LONG, properties: {
    where: { type: 'string', description: LONG },
    becomes: { type: 'string', description: LONG } } };
  const points = { type: 'object', properties: {
    a: point, b: point, c: point, d: point, e: point, f: point } };
  const talk = { type: 'object', properties: {
    x: points, y: points, z: points, w: points } };
  const values = Array.from({ length: 8 }, () => ({ type: 'object',
    properties: { m: talk, n: talk, o: talk } }));
  const got = parse(written(values).join('\n'));
  assert.deepEqual(got.tools.map((t) => t.input_schema), values);
});
