import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { shapeProblems } from './clean-pool-shape.mjs';

const MAP = `# The map
## Files
- \`blacklist/index.md\`
- \`blacklist/type.md\`
- \`cases/*.md\`
`;
const GOOD = {
  'MAP.md': MAP,
  'blacklist/index.md': '# Banned\nCount: B1 to B1, C1 to C2.\n',
  'blacklist/type.md': '# Banned: type\nB1. **Never** a\nC1. **Never** b\n'
    + 'C2. **Never** c\n',
  'cases/one.md': `# One\n${'x\n'.repeat(200)}`,
};

/** A planted pool: the good one with `change` laid over it. */
function problems(change = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'shape-'));
  for (const [f, text] of Object.entries({ ...GOOD, ...change })) {
    if (text === null) continue;
    const p = path.join(root, 'clean-pool', 'websites', f);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
  return shapeProblems(root).join('; ');
}

test('a pool in shape has no problem', () => {
  assert.equal(problems(), '');
});

test('a file off the map and a map line with no file fail', () => {
  assert.match(problems({ 'build/new.md': '# New\n' }),
    /build\/new\.md: not on the map/);
  assert.match(problems({ 'MAP.md': `${MAP}- \`build/gone.md\`\n` }),
    /map: build\/gone\.md has no file/);
});

test('a long page fails, a long case does not', () => {
  const long = `${GOOD['blacklist/type.md']}${'y\n'.repeat(160)}`;
  assert.match(problems({ 'blacklist/type.md': long }),
    /type\.md: over 150 lines/);
});

test('two files with one matter fail', () => {
  assert.match(problems({ 'blacklist/index.md':
    '# Banned: type\nCount: B1 to B1, C1 to C2.\n' }), /one matter/);
});

test('a number lost or standing twice fails', () => {
  const t = GOOD['blacklist/type.md'];
  assert.match(problems({ 'blacklist/type.md':
    t.replace('C2. **Never** c\n', '') }), /C2 is lost/);
  assert.match(problems({ 'blacklist/type.md': `${t}C1. **Never** d\n` }),
    /C1 stands twice/);
});

test('a pointer to a file that is not there fails', () => {
  assert.match(problems({ 'blacklist/type.md':
    `${GOOD['blacklist/type.md']}See \`build/gone.md\`.\n` }),
  /points to build\/gone\.md/);
  assert.match(problems({ 'blacklist/type.md':
    `${GOOD['blacklist/type.md']}Read old.md first.\n` }),
  /points to old\.md/);
});

test('a folder of four pages needs an index', () => {
  const four = Object.fromEntries(['a', 'b', 'c', 'd'].map((n) =>
    [`build/${n}.md`, `# ${n}\n`]));
  const map = `${MAP}${Object.keys(four).map((f) => `- \`${f}\``)
    .join('\n')}\n`;
  assert.match(problems({ ...four, 'MAP.md': map }),
    /build: no index\.md/);
});

test('a map may name pages in a wrapped list', () => {
  const list = '# The map\n`blacklist/` intro words\n## Files\n'
    + '- banned:\n  `blacklist/` index\n  type\n- `cases/*.md`\n';
  assert.equal(problems({ 'MAP.md': list }), '');
});
