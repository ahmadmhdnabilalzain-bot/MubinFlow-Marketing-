// Rows of the list of all jobs end with their talk: one whose talk is
// confirmed, or ruled and carried out, on the file the row names goes. It
// loads no engine, so the host's pass runs it too.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { heldList, writeList } from './held-list.mjs';
import { unsettled } from './talk-state.mjs';

/** The talk `id` on `file`; undefined where the file or talk is not there. */
export function talkAt(file, id) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).talks
      .find((t) => t.id === id);
  } catch {
    return undefined;
  }
}

export function dropEnded(root) {
  const file = path.join(root, 'held.json');
  if (!fs.existsSync(file)) return;
  withFile(file, () => {
    const rows = heldList(file) ?? [];
    const left = rows.filter((r) => {
      const t = r.talkFile && talkAt(r.talkFile, r.talk);
      return !t || unsettled(t);
    });
    if (left.length < rows.length) writeList(file, left);
  });
}
