// Every task the code holds, each with the one agent of org/org.json who
// is responsible for it (owner's order, task 4). The list is derived;
// nothing here is written from memory. A task's agent is what the code
// or its data declares: no name is guessed.
import { sourceOf } from './every-task-text.mjs';
import * as tables from './every-task-tables.mjs';
import * as calls from './every-task-calls.mjs';
import * as doors from './every-task-doors.mjs';
import { columns } from './every-task-columns.mjs';
import { openers } from './every-task-openers.mjs';
import { served } from './every-task-served.mjs';
import { TALKERS } from './every-task-talkers.mjs';

const SOURCES = [...Object.entries(tables), ...Object.entries(calls),
  ...Object.entries(doors)]
  .filter(([name]) => name !== 'namedIn').map(([, f]) => f)
  .concat(openers);

/** Which agents are handed each tool: the runner's own two calls, for
 * every agent, kind of step and document, and the intake chat's loop,
 * which only client-onboarding runs. Needs tsx. */
async function holdersOf(root) {
  const run = '../../packages/runner/src';
  const { toolNamesFor, loopOf } = await import(`${run}/subsets.ts`);
  const { sessionTools } = await import(`${run}/tools.ts`);
  const { readAgentFile } = await import(`${run}/definition.ts`);
  const { STEP_KINDS } = await import(`${run}/tool-rules.ts`);
  const src = sourceOf(root);
  const arts = [...src.json('org/artifacts.json').artifacts.map((a) => a.id),
    'consult'];
  const holders = {};
  for (const { id } of src.json('org/org.json').agents) {
    const file = readAgentFile(root, id);
    const shown = new Set();
    for (const artifact of arts) {
      for (const step of STEP_KINDS) {
        for (const n of toolNamesFor(root, id, { step, artifact })) {
          shown.add(n);
        }
      }
    }
    if (id === 'client-onboarding' && loopOf({ step: 'loop-intake-chat' })) {
      for (const n of toolNamesFor(root, id,
        { step: 'loop-intake-chat', artifact: 'client-brief' })) shown.add(n);
    }
    for (const t of sessionTools(file, [...shown])) {
      (holders[t.name] ??= []).push(id);
    }
  }
  return holders;
}

export async function runtimeOf(root) {
  // the declaration the order jobs themselves read for who is told
  const { seatOf } = await import(
    '../../packages/worker-service/src/step-seats.ts');
  const { doorSeat } = await import(
    '../../apps/web/src/server/door-seats.ts');
  const { marketingTalkRuler: ruler } = await import(
    '../../packages/engine/src/marketing/talks.ts');
  const { JOBS: jobs } = await import(
    '../../packages/worker-service/src/jobs-table.ts');
  const { DEFAULT_KINDS: kinds } = await import(
    '../../packages/host-prod/src/config.ts');
  const { DEFAULT_RULES: alertRules } = await import(
    '../../packages/watch/src/rules.ts');
  return { holders: await holdersOf(root), talkers: TALKERS, seatOf,
    doorSeat, ruler, jobs, kinds,
    alertRules };
}

export function everyTask(root, runtime, overlay) {
  const src = sourceOf(root, overlay);
  return columns(src, served(SOURCES.flatMap((f) => f(src, runtime))));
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
