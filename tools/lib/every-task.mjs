// Every task the code holds, each with the one agent of org/org.json who
// is responsible for it (owner's order, task 4). The list is derived;
// nothing here is written from memory. A task's agent is what the code
// or its data declares: no name is guessed.
import { sourceOf } from './every-task-text.mjs';
import * as tables from './every-task-tables.mjs';
import * as calls from './every-task-calls.mjs';
import { served } from './every-task-served.mjs';
import { TALKERS } from './every-task-talkers.mjs';

export const DATA = 'org/every-task.json';
const SOURCES = [...Object.entries(tables), ...Object.entries(calls)]
  .filter(([name]) => name !== 'namedIn').map(([, f]) => f);

/** What the code itself says at run time: the tool rules the runner
 * reads, and the talk call sites. Needs tsx. */
export async function runtimeOf() {
  const at = '../../packages/runner/src/tool-rules.ts';
  const { RULES, LOOPS } = await import(at);
  return { rules: RULES, chat: LOOPS['intake-chat'], talkers: TALKERS };
}

export function everyTask(root, runtime, overlay) {
  const src = sourceOf(root, overlay);
  const escalate = src.json('org/approvals.json').escalation;
  const agents = src.json('org/org.json').agents;
  const above = (id) => escalate[id]
    ?? agents.find((a) => a.id === id)?.reportsTo ?? id;
  const list = served(SOURCES.flatMap((f) => f(src, runtime)));
  return list.map((t) => {
    if (t.kind !== 'talk') return { ...t, held: 'account-manager' };
    const who = t.owners.length ? t.owners : t.choices ?? [];
    return { ...t, held: [...new Set(who.map(above))].sort() };
  });
}

export const rosterOf = (root, overlay) => sourceOf(root, overlay)
  .json('org/org.json').agents.map((a) => a.id);

/** What is wrong with one task's ownership; null when it has one agent. */
export function faultOf(t, roster) {
  const unknown = [...t.owners, ...(t.choices ?? []),
    ...(t.holders ?? [])]
    .filter((a) => !roster.includes(a));
  if (unknown.length) return `unknown agent ${unknown.join(', ')}`;
  if (t.owners.length > 1) return `two owners ${t.owners.join(', ')}`;
  if (t.holders) return t.holders.length ? null : 'no agent';
  return t.owners.length || t.per ? null : 'no agent';
}

export const faults = (tasks, roster) => tasks.flatMap((t) => {
  const why = faultOf(t, roster);
  return why ? [{ ...t, why }] : [];
});

export const said = (f) =>
  `${f.why}: ${f.kind} ${f.name} (${f.file}:${f.line})`;

export function record(tasks) {
  const note = 'Generated: node tools/every-task.mjs --write';
  return `${JSON.stringify({ note, tasks }, null, 1)}\n`;
}
