// A "stands" with one of the two seats silent, walked through the server's
// clock: at each moment the clock releases the rows it owes and the step
// runs again. Notes the open rows and the askings of the silent seat.
import { openRows } from './held-rows.mjs';
import { releaseRow } from './talk-release.mjs';

export const MOMENTS = [['10 min', 10], ['1 h', 60], ['6 h', 360],
  ['day 1', 1440], ['day 3', 4320], ['day 10', 14400]];
export const SILENCES = ['none', 'hung', 'empty'];
export const LATE = 'day 3';

/** One silent asking of the second seat. */
export function silent(mode) {
  if (mode === 'empty') return '';
  throw new Error(mode === 'none' ? 'no such seat is available'
    : 'the run timed out');
}

/** `road`: { file, job, step, asked, makes, seats }; `late()` lets the
 * silent seat answer from then on, where given. */
export async function walkClock(t, road, late, person) {
  const start = Date.now();
  const rows = () => openRows(road.file, road.job);
  const seen = [{ moment: 'ruled', rows: rows().length,
    asked: road.asked() }];
  for (const [moment, minutes] of MOMENTS) {
    t.mock.timers.setTime(start + minutes * 60_000);
    if (moment === LATE) late?.();
    // a person's answer on the row, where one is tried
    if (moment === LATE && person) {
      for (const r of rows()) {
        await releaseRow(road.file, road.job, { matter: r.matter,
          words: person, by: 'account-manager' }, road.seats)
          .catch((e) => e);
      }
    }
    for (const r of rows().filter((x) => x.clock)) {
      await releaseRow(road.file, road.job, { matter: r.matter, words: '',
        by: 'clock', clock: true }, road.seats).catch((e) => e);
    }
    const out = await road.step().catch((e) => ({ threw: e.message }));
    seen.push({ moment, rows: rows().length, asked: road.asked(),
      goesOn: out.goesOn === true, makes: road.makes() });
  }
  return seen;
}
