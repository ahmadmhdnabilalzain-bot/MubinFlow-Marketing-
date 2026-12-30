// LEDGER 4uw, 5en: the handover is never more than 2 hours behind the
// newest commit. Exit 1 when the stamp is missing, badly formed or stale.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STAMP = /^Updated: (\d{4}-\d{2}-\d{2}T\d{2}:\d{2})Z$/;
export const LIMIT_MIN = 120;

/** Pure check. commitIso may be null (stamp format only). */
export function checkFresh(text, commitIso = null) {
  const line = text.split('\n').slice(0, 15).map((l) => STAMP.exec(l))
    .find(Boolean);
  if (!line) return { ok: false, problem: 'no valid "Updated:" stamp' };
  const stamp = new Date(`${line[1]}:00Z`);
  if (Number.isNaN(stamp.getTime())) {
    return { ok: false, problem: 'stamp is not a real time' };
  }
  const res = { ok: true, stamp: stamp.toISOString() };
  if (commitIso === null) return res;
  const commit = new Date(commitIso);
  res.commit = commit.toISOString();
  res.gap = Math.round((commit - stamp) / 60000);
  if (res.gap > LIMIT_MIN) {
    res.ok = false;
    res.problem = `commit is ${res.gap} min after the stamp (max ${LIMIT_MIN})`;
  }
  return res;
}

function commitTime() {
  try {
    return execSync('git log -1 --format=%cI', {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim() || null;
  } catch { return null; }
}

function main() {
  const noGit = process.argv.includes('--no-git');
  const text = fs.readFileSync('HANDOVER.md', 'utf8');
  const r = checkFresh(text, noGit ? null : commitTime());
  console.log(`stamp ${r.stamp ?? '-'} commit ${r.commit ?? '-'} `
    + `gap ${r.gap ?? '-'} min`);
  if (!r.ok) console.error(`FAIL: ${r.problem}`);
  process.exit(r.ok ? 0 : 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
