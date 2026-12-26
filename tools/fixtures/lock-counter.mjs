// Adds one to a number in a file `rounds` times under the lock. With
// `die`, one round in fifty kills this process inside the lock.
import fs from 'node:fs';
import { writeAtomic } from '../lib/atomic-write.mjs';
import { withFile } from '../lib/file-lock.mjs';

const [file, rounds, die] = process.argv.slice(2);
const done = `${file}.${process.pid}.done`;
for (let n = 0; n < Number(rounds); n += 1) {
  withFile(file, () => {
    if (die && n % 50 === 49) process.kill(process.pid, 'SIGKILL');
    writeAtomic(file, String(Number(fs.readFileSync(file, 'utf8')) + 1));
    fs.appendFileSync(done, '.');
  });
}
