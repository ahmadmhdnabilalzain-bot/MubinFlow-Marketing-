// The folder a proof run writes into: new or empty, never one that holds
// files. Nothing is deleted here or by the scripts that use it.
import fs from 'node:fs';
import path from 'node:path';

export function emptyDir(dir) {
  const d = path.resolve(dir);
  if (fs.existsSync(d) && fs.readdirSync(d).length) {
    throw new Error(`${d} holds files; name a new or empty folder`);
  }
  fs.mkdirSync(d, { recursive: true });
  return d;
}
