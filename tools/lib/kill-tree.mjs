// Ends everything a child started. A seat's Claude command runs in its
// own process group (so its own silence limit can end it whole), so a
// kill of the parent's group does not reach it: the tree is walked first,
// while the parent still lives.
import fs from 'node:fs';

function parentOf(pid) {
  try {
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    return Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
  } catch {
    return 0;
  }
}

/** Every process under `pid`, itself not included. */
export function descendants(pid) {
  if (!pid || !fs.existsSync('/proc')) return [];
  const all = fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d))
    .map(Number).map((id) => [id, parentOf(id)]);
  const found = [];
  for (let at = [pid]; at.length;) {
    at = all.filter(([, up]) => at.includes(up)).map(([id]) => id);
    found.push(...at);
  }
  return found;
}

/** Kills every process under `pid`; the caller ends `pid` itself. */
export function killDescendants(pid) {
  for (const id of descendants(pid)) {
    try { process.kill(id, 'SIGKILL'); } catch { /* already over */ }
  }
}
