// The use of a kept answer, given back. Kept apart from the social order's
// terms so that the paid door does not load them: the web app builds it.
import fs from 'node:fs';
import path from 'node:path';

/** A seat gave no answer after the words were taken: that was no try on
 * them, so the answers kept in `dir` and just read get their use back. */
export function noTry(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const file = path.join(dir, name);
    let was;
    try { was = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { continue; }
    if (!was.open) continue;
    fs.writeFileSync(file, JSON.stringify({ ...was, open: false,
      uses: Math.max(0, was.uses - 1) }, null, 1));
  }
}
