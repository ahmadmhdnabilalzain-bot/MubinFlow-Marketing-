import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHtml, checkHeaders } from './email-check.mjs';

const GOOD = `<html lang="en"><body><table role="presentation"><tr><td>
<img src="a.png" alt="Dates box"><a href="https://x.ae/unsubscribe">
Unsubscribe</a></td></tr></table></body></html>`;

test('a clean English email passes', () => {
  const r = checkHtml(GOOD);
  assert.equal(r.ok, true);
  assert.deepEqual(r.issues, []);
});

test('edge: Arabic text without dir, no lang, no alt, vague link', () => {
  const bad = '<html><body><table><tr><td>مرحبا<img src="a.png">' +
    '<a href="https://x.ae/o">click here</a></td></tr></table></body></html>';
  const ids = checkHtml(bad).issues.map((i) => i.id).sort();
  assert.deepEqual(ids,
    ['alt', 'dir', 'lang', 'link-text', 'table-role', 'unsubscribe']);
});

test('headers: one-click pair and DKIM found, folded lines read', () => {
  const raw = 'From: a@x.ae\r\nList-Unsubscribe: <https://x.ae/u/1>,\r\n' +
    ' <mailto:u@x.ae>\r\n' +
    'List-Unsubscribe-Post: List-Unsubscribe=One-Click\r\n' +
    'DKIM-Signature: v=1; d=x.ae\r\n\r\nbody';
  assert.equal(checkHeaders(raw).ok, true);
});

test('edge: header only in the body is not a header', () => {
  const raw = 'From: a@x.ae\r\n\r\nList-Unsubscribe: <https://x.ae/u>';
  const ids = checkHeaders(raw).issues.map((i) => i.id);
  assert.deepEqual(ids, ['lu', 'lu-post', 'dkim']);
});
