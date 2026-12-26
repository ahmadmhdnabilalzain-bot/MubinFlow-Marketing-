// A state file of our own: none on file is one answer; one that is cut,
// emptied or unreadable is never that answer. It throws, so nothing is
// bought again or sent out on what it held.
import fs from 'node:fs';

/** JSON as a sound file holds it: a byte mark at its head is no fault. */
export const parseJson = (text) => JSON.parse(text.replace(/^\uFEFF/, ''));

/** The parsed file, or undefined where there is none. */
export function ownRecord(file) {
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) return undefined;
  try {
    return parseJson(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw Object.assign(new Error(`unreadable: the record ${file} cannot be `
      + `read (${e.message}); a person mends or removes it`),
    { unprepared: true });
  }
}
