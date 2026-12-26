// An agent's one model, everywhere it runs (owner, 5dh): the one
// org/runtime.json gives it.
import fs from 'node:fs';

const FILE = new URL('../../org/runtime.json', import.meta.url);

export function modelOfAgent(agent) {
  const model = JSON.parse(fs.readFileSync(FILE, 'utf8')).models[agent];
  if (!model) throw new Error(`org/runtime.json names no model for ${agent}`);
  return model;
}

/** A call's model by the role it is made for: the agent's own where the
 * role is an agent, else `otherwise` (a reader that is no agent). */
export function modelForRole(role, otherwise) {
  return JSON.parse(fs.readFileSync(FILE, 'utf8')).models[role] ?? otherwise;
}
