import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCss, parseCss } from './check-scale.mjs';

const rules = (css) => checkCss(css).map((x) => x.rule);

test('on-scale type and spacing pass, off-scale values are flagged', () => {
  const ok = 'p { font-size: 18px; margin: 0 0 16px; padding: 8px 24px; }';
  assert.deepEqual(rules(ok), []);
  const bad = 'p { font-size: 17px; margin: 13px; gap: 22px; }';
  assert.deepEqual(rules(bad), ['type-off-scale', 'space-off-scale',
    'space-off-scale']);
});

test('clamp checks its ends; var, calc and percent are skipped', () => {
  const css = 'h1 { font-size: clamp(1.875rem, 1.25rem + 2.7778vw, 3.75rem); }'
    + 'h2 { font-size: clamp(1.4rem, 5vw, 2rem); padding: calc(1rem + 3px);'
    + ' margin: var(--x) 50% auto; }';
  const found = checkCss(css);
  assert.deepEqual(found.map((x) => x.selector), ['h2', 'h2']);
  assert.match(found[0].message, /22\.4px/);
});

test('targets: 20px fails, 40px warns, 44px passes, links are exempt', () => {
  const css = '.btn { min-height: 20px; } button { height: 40px; }'
    + ' .icon-button { min-block-size: 44px; } a { height: 12px; }';
  const found = checkCss(css);
  assert.deepEqual(found.map((x) => x.rule), ['target-fail', 'target-small']);
});

test('inputs under 16px zoom iOS and text under 12px is an error', () => {
  const found = checkCss('input { font-size: 14px; }'
    + ' small { font-size: 10px; }');
  assert.deepEqual(found.map((x) => `${x.rule}:${x.severity}`).sort(), [
    'input-zoom:error', 'type-too-small:error']);
});

test('Arabic letter-spacing and removed focus are errors', () => {
  const css = '[lang="ar"] { letter-spacing: 0.05em; line-height: 0.9; }'
    + ' a { outline: none; }';
  assert.deepEqual(rules(css), ['arabic-tracking', 'leading', 'focus-removed']);
  const kept = 'a { outline: none; } a:focus-visible { outline: 3px solid; }';
  assert.deepEqual(rules(kept), []);
});

test('edge: comments, nested at-rules, line numbers and physical props', () => {
  const css = '/* margin: 13px */\n@media (min-width: 768px) {\n'
    + '  .card {\n    margin-left: 7px;\n  }\n}\n';
  const found = checkCss(css);
  assert.deepEqual(found.map((x) => [x.line, x.rule]), [
    [4, 'space-off-scale'], [4, 'physical']]);
  assert.equal(parseCss('').length, 0);
  assert.deepEqual(checkCss('a { }'), []);
});
