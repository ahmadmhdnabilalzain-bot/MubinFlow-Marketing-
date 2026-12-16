// The council's seats as the code builds them (LEDGER 4ly): the id,
// vendor and model of each member that marketingCouncilMembers makes,
// read by running it in a child process (it needs tsx, and makes no
// call to any model). null and the reason when it cannot be read.
import { execFileSync } from 'node:child_process';

const SCRIPT = `
const { marketingCouncilMembers } = await import(
  './packages/runner/src/council-members.ts');
const m = marketingCouncilMembers('C-0001-J001', { root: process.cwd() });
console.log(JSON.stringify(m.map((x) => ({ id: x.id, vendor: x.vendor,
  model: x.model }))));
`;

const memo = new Map();

/** { seats } or { error } for the repository at `root` (read once per
 * run: the child process takes seconds). */
export function councilSeats(root) {
  if (!memo.has(root)) memo.set(root, readSeats(root));
  return memo.get(root);
}

function readSeats(root) {
  try {
    const out = execFileSync(process.execPath, ['--import', 'tsx',
      '--input-type=module', '-e', SCRIPT], { cwd: root, encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
    const seats = JSON.parse(out.trim().split('\n').at(-1));
    return Array.isArray(seats) && seats.length > 0 ? { seats }
      : { error: 'marketingCouncilMembers returned no seat' };
  } catch (e) {
    return { error: String(e.message ?? e).split('\n')[0].slice(0, 160) };
  }
}
