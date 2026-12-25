// Part 3 of a clean pool case against its sheet plan: every picture
// number in the table is on a sheet, every picture is in a row, and
// the row's seconds are the plan's, within one second.
const SLACK = 1;
const PICTURE = /\.(jpe?g|png|webp)$/i;
const NUM = '(\\d+(?:\\.\\d+)?)';
/* "R2" and "LM26" are names, "film 1," and "2030," label a recording */
const NAMES = /[A-Za-z]\d+|\bfilm \d+,|\b\d{4},/g;

/** "6, 10" and "11-16" as a list of picture numbers. */
function pictures(cell) {
  return cell.split(',').flatMap((bit) => {
    const m = bit.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return [];
    const [a, b] = [Number(m[1]), Number(m[2] ?? m[1])];
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  });
}

const rangeOf = (cell) => cell.replace(NAMES, ' ')
  .match(new RegExp(`${NUM}\\s*(?:to|-)\\s*${NUM}`));

/** A range also says how far the row's pictures reach. */
function span(numbers, cell, times, line) {
  const range = rangeOf(cell);
  if (!range || numbers.length < 2) return [];
  const said = [Number(range[1]), Number(range[2])].sort((a, b) => a - b);
  const all = numbers.map((n) => times[n - 1]);
  const got = [Math.min(...all), Math.max(...all)];
  if (got.every((s, i) => Math.abs(s - said[i]) <= SLACK)) return [];
  return [`pictures run from ${got[0]} to ${got[1]} s on the sheet,`
    + ` not ${range[1]} to ${range[2]}: ${line}`];
}

/** Which picture should be at which second. A range, or fewer seconds
 * than pictures, compares the first and the last; one second alone is
 * claimed by every picture of the row. */
function pairs(numbers, cell) {
  const text = cell.replace(NAMES, ' ');
  const range = text.match(new RegExp(`${NUM}\\s*(?:to|-)\\s*${NUM}`));
  const all = text.match(new RegExp(NUM, 'g')) ?? [];
  const seconds = range ? [range[1], range[2]] : all.slice(-numbers.length);
  if (!range && seconds.length === 1) {
    return numbers.map((n) => [n, Number(seconds[0])]);
  }
  if (!range && seconds.length === numbers.length) {
    return numbers.map((n, i) => [n, Number(seconds[i])]);
  }
  const ends = [[numbers[0], Number(seconds[0])]];
  if (seconds.length > 1) {
    ends.push([numbers.at(-1), Number(seconds.at(-1))]);
  }
  return seconds.length ? ends : [];
}

function oneRow(line, times, seen) {
  const [, first = '', second = ''] = line.split('|').map((c) => c.trim());
  const numbers = pictures(first);
  if (!numbers.length) return [`no picture number in ${line}`];
  const twice = numbers.filter((n) => seen.has(n))
    .map((n) => `picture ${n} is in two rows: ${line}`);
  numbers.forEach((n) => seen.add(n));
  if (twice.length) return twice;
  const off = numbers.filter((n) => n < 1 || n > times.length)
    .map((n) => `picture ${n} is not on the sheets: ${line}`);
  if (off.length) return off;
  /* a still picture has no time in the plan, so nothing to compare */
  const timed = numbers.filter((n) => times[n - 1] !== undefined);
  if (!timed.length) return [];
  const found = pairs(timed, second);
  if (!found.length) return [`no second in ${line}`];
  /* "N on": the first is at N, the rest run on from there */
  const onward = /\d\s*on\b/.test(second);
  const fits = (n, s) => (onward && n !== timed[0]
    ? times[n - 1] >= s - SLACK : Math.abs(times[n - 1] - s) <= SLACK);
  const ends = found
    .filter(([n, s]) => !fits(n, s))
    .map(([n, s]) => `picture ${n} is at ${times[n - 1]} s on the sheet,`
      + ` not ${s}: ${line}`);
  return ends.concat(span(timed, second, times, line));
}

/** What is wrong with a part 3 table, each naming its row. */
export function rowProblems(part3, spec) {
  const times = spec.sheets.flatMap((s) => s.stills
    .map((x) => (PICTURE.test(x.video) ? undefined : x.t)));
  const rows = part3.split('\n').filter((l) => l.startsWith('|')).slice(2);
  const seen = new Set();
  const found = rows.flatMap((line) => oneRow(line, times, seen));
  times.forEach((_, i) => {
    if (!seen.has(i + 1)) found.push(`picture ${i + 1} is in no row of part 3`);
  });
  return found;
}

/** The sheets a plan gives, named and numbered as they are built. */
export function plannedSheets(site, spec) {
  let first = 1;
  return spec.sheets.map((sheet, i) => {
    const stills = [first, first + sheet.stills.length - 1];
    first += sheet.stills.length;
    return { file: `${site}-${i + 1}-${sheet.name}.webp`, stills, sheet };
  });
}

/** Where the listed sheets are not the ones the plan would build. */
export function planProblems(site, spec, list) {
  const short = (all) => all.map((s) => `${s.file} ${s.stills}`).join('; ');
  return short(plannedSheets(site, spec)) === short(list) ? []
    : [`the listed sheets are not the plan's: ${short(list)}`];
}
