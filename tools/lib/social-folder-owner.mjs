// Job folders are named by the order id alone, so each is claimed by the
// first client that uses it: another client with the same id is refused
// before anything of theirs is written beside it.
import fs from 'node:fs';
import path from 'node:path';
import { jobDir } from './social-pictures.mjs';

function claim(dir, client) {
  const file = path.join(dir, 'order-file', 'client');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try { fs.writeFileSync(file, String(client), { flag: 'wx' }); } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    if (fs.readFileSync(file, 'utf8') !== String(client)) {
      throw new Error(`the folder ${path.basename(dir)} belongs to another `
        + 'client: two orders may not share one folder');
    }
  }
}

/** Claims the order's brief folder and its job folder for `client`. */
export function claimFolders(jobsRoot, job, client, order) {
  claim(path.join(jobsRoot, order), client);
  claim(jobDir(jobsRoot, job), client);
}
