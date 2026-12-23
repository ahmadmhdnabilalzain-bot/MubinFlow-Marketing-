// LEDGER 4bw: the lead builds nothing; workers do, in sub-sessions.
// A PreToolUse hook (.claude/settings.json) runs this on every Edit,
// Write and NotebookEdit. A session on a named branch that is not a
// worker branch (claude/w-*, claude/gu-*,
// claude/fix-*, claude/cap-*, claude/rows-*, claude/gap-*) is the
// lead: it may edit LEDGER.md, HANDOVER.md and briefs only. A
// worker is told apart by its branch
// or by MF_ROLE=worker; a detached head is never the lead. A call made
// inside a subagent carries `agent_id` in the hook input: the lead's
// in-session subagents are workers, whatever branch they share. A
// refusal is exit code 2 and a line on stderr. Shell edits are not
// caught.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const LEAD_MAY_EDIT = [
  /^LEDGER\.md$/, /^HANDOVER\.md$/, /^docs\/briefs\/[^/]+\.md$/,
];
export const WORKER_BRANCH = /^claude\/(w|gu|gs|fix|cap|rows|gap)-/;

/** The refusal for an edit of `file`, or null when it is allowed. */
export function leadEditRefusal({ file, root, branch, role, agentId }) {
  if (agentId || role === 'worker' || branch === 'HEAD' || !branch) return null;
  if (WORKER_BRANCH.test(branch)) return null;
  const rel = path.relative(root, path.resolve(root, file))
    .split(path.sep).join('/');
  if (LEAD_MAY_EDIT.some((re) => re.test(rel))) return null;
  return `${rel}: the lead builds nothing (LEDGER 4bw); brief a worker. `
    + 'The lead edits LEDGER.md, HANDOVER.md and docs/briefs only.';
}

function branchOf(cwd) {
  try {
    return execFileSync('git', ['symbolic-ref', '-q', '--short', 'HEAD'],
      { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    if (e.status === 1) return 'HEAD';
    throw new Error(`lead-edit-guard: cannot read the branch: ${e.message}`);
  }
}

async function main() {
  let raw = '';
  for await (const c of process.stdin) raw += c;
  const input = JSON.parse(raw);
  const t = input.tool_input ?? {};
  const file = t.file_path ?? t.notebook_path;
  if (!file) return 0;
  const cwd = input.cwd ?? process.cwd();
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'],
    { cwd, encoding: 'utf8' }).trim();
  const msg = leadEditRefusal({ file, root, branch: branchOf(cwd),
    role: process.env.MF_ROLE, agentId: input.agent_id });
  if (msg) { console.error(msg); return 2; }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().then((c) => process.exit(c), (e) => {
    console.error(e.message); process.exit(2);
  });
}
