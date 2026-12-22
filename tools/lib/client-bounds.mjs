// The abuse guard on a client's own words (the owner's rule keeps abuse
// guards; 4za removes writing limits). One bound far above anything a
// person writes. Past it the words are refused in plain words and
// nothing is recorded: never cut.

export const NOTE_MAX = 20_000;
export const NAME_MAX = 200;

const over = (text, max, what) => {
  const n = String(text ?? '').length;
  return n <= max ? null : `${what} is ${n} characters long, more than `
    + `the ${max} we can take; nothing was recorded. Please send a `
    + 'shorter one.';
};

export const overNote = (text, what = 'the note') =>
  over(text, NOTE_MAX, what);
export const overName = (text, what = 'the name') =>
  over(text, NAME_MAX, what);

/** Every client text in `value` (objects and lists walked) that is over
 * the note bound, one plain line each. */
export function overLong(value, what = 'the text') {
  if (typeof value === 'string') return [overNote(value, what)]
    .filter(Boolean);
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) =>
    overLong(v, `${what}.${k}`));
}
