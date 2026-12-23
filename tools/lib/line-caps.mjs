// Owner rule 4yi: a size cap is measured and monitored, never a stop.
// Each agent file's line count is filed, and one over the cap is a
// warning. The generator of the agent files files the counts.
import fs from 'node:fs';
import path from 'node:path';
import { uaeToday } from './uae-today.mjs';

/** 1310 was the cap until `artifact_patch` (4xx). */
export const LINES_CAP = 1320;
export const LINES_FILE = 'org/monitor/line-caps.json';

/** Lines of every agents/<id>/agent.md under `root`. */
export function agentLines(root) {
  const lines = {};
  for (const id of fs.readdirSync(path.join(root, 'agents')).sort()) {
    lines[id] = fs.readFileSync(path.join(root, 'agents', id, 'agent.md'),
      'utf8').split('\n').length;
  }
  return lines;
}

/** Files the counts in `file`, warning of any over the cap. A record
 * whose figures have not changed keeps its date. */
export function fileLineCaps(root, file = path.join(root, LINES_FILE)) {
  const lines = agentLines(root);
  for (const [id, n] of Object.entries(lines)) {
    if (n > LINES_CAP) {
      console.warn(`WARNING agent file ${id} has ${n} lines, over `
        + `${LINES_CAP}`);
    }
  }
  const was = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const same = was.cap === LINES_CAP
    && JSON.stringify(was.lines) === JSON.stringify(lines);
  if (same) return was;
  const now = { date: uaeToday(), cap: LINES_CAP, lines };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(now, null, 1)}\n`);
  return now;
}
