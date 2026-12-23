// The copy of what a publish writes over, on our own disk beside the
// order, so a restore is possible after any stop. Kept after a good
// launch: it is the way back.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const b64 = (f) => ({ path: f.path,
  bytes: Buffer.from(f.bytes).toString('base64') });
const bytes = (f) => ({ path: f.path,
  bytes: new Uint8Array(Buffer.from(f.bytes, 'base64')) });

export function backupFiles(orderFile) {
  const dir = path.join(path.dirname(path.resolve(orderFile)),
    'host-backups');
  const at = (takenAt) => path.join(dir,
    `${takenAt.replace(/[^0-9A-Za-z]+/g, '-')}.json`);
  return {
    async put(_client, takenAt, b) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      writeAtomic(at(takenAt),
        JSON.stringify({ ...b, files: b.files.map(b64) }));
    },
    async get(_client, takenAt) {
      if (!fs.existsSync(at(takenAt))) return undefined;
      const b = JSON.parse(fs.readFileSync(at(takenAt), 'utf8'));
      return { ...b, files: b.files.map(bytes) };
    },
  };
}
