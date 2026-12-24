// A moving date is decided by the official UAE announcement; until then
// our figure is an estimate, and the skill matrices say so.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (name) => fs.readFileSync(new URL(
  `../docs/standards/skill-matrix-${name}.md`, import.meta.url), 'utf8')
  .replace(/\s+/g, ' ');

test('no matrix takes a moving date from another calendar', () => {
  for (const name of ['copywriter', 'trend-analyst']) {
    const text = read(name);
    assert.doesNotMatch(text, /Umm al-Qura/, name);
    assert.match(text, /official UAE announcement/, name);
  }
});
