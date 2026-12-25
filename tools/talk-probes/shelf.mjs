// The store a release reads: every talk file a probe wrote, and every list
// it keeps in memory, put on disk as the flow's own store would have it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const lists = [];
const dirs = [];
if (process.env.TALK_PLANT?.startsWith('late')) {
  const make = fs.mkdtempSync;
  fs.mkdtempSync = (...a) => {
    const dir = make(...a);
    dirs.push(dir);
    return dir;
  };
}

/** `list`, a probe's own talks, as one a release can find. */
export const onDisk = (list) => {
  lists.push(list);
  return list;
};

const holdsTalks = (file) => file.endsWith('.json')
  && fs.readFileSync(file, 'utf8').includes('"turns"');

/** A real second run is a new process; this one keeps its talk files in
 * memory, so each is read anew. */
async function reread(dir) {
  const { fileTalks } = await import('../lib/talk-seat.mjs');
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (!holdsTalks(file)) continue;
    const now = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(now)) {
      fileTalks(file).talks.splice(0, Infinity, ...now);
    }
  }
}

/** The account manager's release, over all of it; how many it opened. */
export async function released() {
  const { releaseHeld } = await import('../lib/talk-release.mjs');
  const open = (dir) => releaseHeld(dir, 'The answer has come: ask again.',
    'account-manager').length;
  let n = 0;
  for (const dir of dirs.filter((d) => fs.existsSync(d))) {
    n += open(dir);
    await reread(dir);
  }
  const shelf = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-shelf-'));
  for (const list of lists) {
    const file = path.join(shelf, 'talks.json');
    fs.writeFileSync(file, JSON.stringify(list));
    n += open(shelf);
    list.splice(0, Infinity, ...JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  return n;
}
