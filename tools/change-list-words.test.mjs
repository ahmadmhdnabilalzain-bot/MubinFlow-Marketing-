// A change-list name is found as whole words, never inside another word.
import assert from 'node:assert/strict';
import test from 'node:test';
import { changeListFaults } from './lib/change-list.mjs';

const faults = (action, name, text, build = true) => changeListFaults(
  { scenario: 'upgrade', amendments: [] }, text, { build },
  { changeList: [{ kind: 'service', action, name }] });

test('a removed item is not seen inside another word', () => {
  assert.deepEqual(faults('remove', 'Spa', 'Parking space for all'), []);
  assert.deepEqual(faults('remove', 'art', 'Start your order'), []);
});

test('an added item is not satisfied by a longer word', () => {
  assert.equal(faults('add', 'Art', 'Start your order').length, 1);
});

test('the name itself is found beside punctuation and new lines', () => {
  for (const said of ['Spa.', '(spa)', '<h2>Spa</h2>', 'our\\nSpa\\nday',
    'Day\n  spa']) {
    assert.equal(faults('remove', 'spa', said).length, 1, said);
  }
});

test('an Arabic name keeps its joined particles', () => {
  for (const said of ['خدمة التنظيف', 'والتنظيف', 'للتنظيف', 'بالتنظيف']) {
    assert.equal(faults('add', 'التنظيف', said).length, 0, said);
  }
  assert.equal(faults('add', 'ورد', 'موردون').length, 1);
});
