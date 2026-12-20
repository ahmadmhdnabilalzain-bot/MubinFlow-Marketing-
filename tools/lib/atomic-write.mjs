// An order file is never seen half written: the text goes to a file
// beside it and is renamed over it, which is one step on one disk. A
// reader meets the old file or the new one, never a torn one.
import fs from 'node:fs';

export function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  }
}
