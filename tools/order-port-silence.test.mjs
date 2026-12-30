// The order machines' seat ports never turn a silent seat, a refused key
// or a held door into a failed try: a `catch` there that answers with a
// failure says first what it throws on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const PORTS = ['social-order-script', 'social-order-next',
  'social-approved-seams', 'social-order-senior', 'social-order-seams',
  'website-order-port', 'change-round',
  'website-interaction', 'studies-choice'];
const FAILS = /ok: false|code: 'failed'|failed = \{|status: 'refused'/;
const ASKS = /noTry\(|isSilence\(|notMade\(|\.unread\b/;

/** The body of each `catch {…}` block of `text`. */
function catches(text) {
  return [...text.matchAll(/\bcatch\s*(\([^)]*\))?\s*\{/g)].map((m) => {
    let at = m.index + m[0].length, deep = 1;
    for (; deep; at += 1) {
      deep += text[at] === '{' ? 1 : text[at] === '}' ? -1 : 0;
    }
    return { line: text.slice(0, m.index).split('\n').length,
      named: Boolean(m[1]), body: text.slice(m.index, at) };
  });
}

// no seat is asked in these: a file of ours could not be read
const NO_SEAT = /the usage record cannot be read/;

/** A catch that names the error, fails on it and asks nothing of it. */
const open = (text) => catches(text).filter((c) => c.named
  && FAILS.test(c.body) && !ASKS.test(c.body) && !NO_SEAT.test(c.body));

test('planted: a catch that fails on any error is seen', () => {
  assert.equal(open('try { a(); } catch (e) {\n'
    + '  return { ok: false, why: e.message };\n}').length, 1);
  assert.equal(open('try { a(); } catch (e) {\n  if (noTry(e)) throw e;\n'
    + '  return { ok: false };\n}').length, 0);
});

test('no order port fails a try on a silent seat', () => {
  const found = PORTS.flatMap((name) => open(fs.readFileSync(
    new URL(`./lib/${name}.mjs`, import.meta.url), 'utf8'))
    .map((c) => `${name}.mjs:${c.line}`));
  assert.deepEqual(found, []);
});
