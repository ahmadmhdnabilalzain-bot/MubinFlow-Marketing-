// The ban scan must stay linear: a large SVG with no braces once made
// ruleBlocks quadratic and `npm run check` sat for ten minutes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ruleBlocks } from './lib/ui-bans-css.mjs';
import { scanText } from './check-ui-bans.mjs';

const OLD = (text) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map((m) => [m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim(), m[2],
    m.index + m[0].indexOf('{') + 1]);

test('ruleBlocks finds what the old pattern found', () => {
  const bits = ['a', ' b', '{', '}', '.x', 'color:red;', '\n', '/* c */'];
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648)
    / 2147483648;
  for (let n = 0; n < 400; n++) {
    let s = '';
    for (let i = 0; i < 12; i++) s += bits[Math.floor(rnd() * bits.length)];
    const got = ruleBlocks(s).map((b) => [b.selector, b.body, b.start]);
    assert.deepEqual(got, OLD(s), JSON.stringify(s));
  }
});

test('a 600 KB brace-free svg scans in under two seconds', () => {
  const d = 'M331.2 400.5L336.1 401.2L339.9 402.3 '.repeat(16000);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`;
  const t = Date.now();
  scanText('lab/x/big.svg', svg, []);
  assert.ok(Date.now() - t < 2000, `took ${Date.now() - t} ms`);
});
