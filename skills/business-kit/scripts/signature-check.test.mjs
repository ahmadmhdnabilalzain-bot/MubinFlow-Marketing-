import test from "node:test";
import assert from "node:assert/strict";
import { checkSignature } from "./signature-check.mjs";

const GOOD = `<table width="500"><tr><td>Sara Ali, Sales
<img src="a.png" alt="Logo" width="80" height="30"></td>
<td dir="rtl">سارة علي</td></tr></table>`;

test("a text table with sized, labelled images and rtl passes", () => {
  assert.equal(checkSignature(GOOD).ok, true);
});

test("edge: a single image with no text fails", () => {
  const r = checkSignature('<img src="s.png" alt="x" width="500" height="90">');
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /image only/);
});

test("edge: Arabic without a dir attribute and a 700 px width fail", () => {
  const r = checkSignature('<table style="width:700px"><tr><td>سارة علي ' +
    "مدير المبيعات</td></tr></table>");
  assert.equal(r.problems.length, 2);
});

test("edge: an image without alt or size fails; long html fails", () => {
  const r = checkSignature("<p>Contact us today</p><img src=a.png>" +
    "x".repeat(10100));
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /alt/);
  assert.match(r.problems.join(), /10,000/);
});
