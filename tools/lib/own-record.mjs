// A state file of our own: none on file is one answer; one that is cut,
// emptied or unreadable is never that answer. It throws, so nothing is
// bought again or sent out on what it held.
import fs from 'node:fs';

/** The parsed file, or undefined where there is none. */
export function ownRecord(file) {
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) return undefined;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw Object.assign(new Error(`unreadable: the record ${file} cannot be `
      + `read (${e.message}); a person mends or removes it`),
    { unprepared: true });
  }
}
