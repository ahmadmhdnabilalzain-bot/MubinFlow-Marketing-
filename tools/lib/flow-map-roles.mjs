// Reads one role's model from the code (org/runtime.json and
// agents/<role>/agent.md), for tools/flow-map.mjs.
import fs from 'node:fs';
import path from 'node:path';

/** The model of a role as the runtime table gives it (org/runtime.json,
 * which the agent files are generated from); the agent file only when
 * the table has no row. */
export function modelOf(root, role) {
  const f = path.join(root, 'org', 'runtime.json');
  const table = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    .models ?? {} : {};
  return table[role] ?? agentHeader(root, role).model;
}

/** The model in the header of agents/<role>/agent.md. */
export function agentHeader(root, role) {
  const file = path.join(root, 'agents', role, 'agent.md');
  if (!fs.existsSync(file)) return { model: null, file: null };
  const head = fs.readFileSync(file, 'utf8').split('\n').slice(0, 80);
  const model = head.find((l) => l.startsWith('model:'))
    ?.slice(6).trim() ?? null;
  return { model, file: path.relative(root, file) };
}

export function roleInfo(root, role) {
  const h = agentHeader(root, role);
  return { agentFile: h.file, model: modelOf(root, role) };
}
