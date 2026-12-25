// Social links wrap to a second row on a narrow phone: the rows keep the
// least gap the page check allows between two targets (8 px).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('wrapped social links keep 8 px between rows', () => {
  const css = fs.readFileSync(new URL('./lib/site-build/base.css',
    import.meta.url), 'utf8');
  const [, row] = /\.social\{[^}]*?gap:([\d.]+(?:rem)?) /.exec(css);
  assert.ok(Number.parseFloat(row) * 16 >= 8, `row gap ${row}`);
});

const css = (name) => fs.readFileSync(new URL(`./lib/site-build/${name}`,
  import.meta.url), 'utf8');

test('a heading that is a link stands 44 px tall', () => {
  assert.match(css('story/story-parts.css'),
    /\.sty-words a\{[^}]*display:block;min-height:44px/);
});

test('a lone app screen is not pulled up over the button', () => {
  const at = css('pages/window.css');
  assert.doesNotMatch(at, /\.pp-app \.pp-main\{[^}]*margin-block-start:-/);
  assert.match(at, /\.pp-app \.pp-back\+\.pp-main\{margin-block-start:-36%\}/);
});
