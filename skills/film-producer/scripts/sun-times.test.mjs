import test from 'node:test';
import assert from 'node:assert/strict';
import { sunTimes } from './sun-times.mjs';

const mins = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));

test('equinox day is near twelve hours and summer beats winter', () => {
  const eq = sunTimes('2026-03-21', 'dubai');
  assert.ok(Math.abs(eq.daylightMinutes - 728) <= 3);
  const sum = sunTimes('2026-06-21', 'dubai');
  const win = sunTimes('2026-12-21', 'dubai');
  assert.ok(sum.daylightMinutes - win.daylightMinutes > 150);
  assert.ok(mins(win.goldenEveningStarts) < mins(win.sunset));
});

test('Abu Dhabi is later than Dubai; bad input is refused', () => {
  const d = sunTimes('2026-12-21', 'dubai');
  const a = sunTimes('2026-12-21', 'abu-dhabi');
  assert.ok(mins(a.sunrise) > mins(d.sunrise));
  assert.throws(() => sunTimes('not-a-date'), /bad date/);
  assert.throws(() => sunTimes('2026-12-21', 'nowhere'), /unknown place/);
});
