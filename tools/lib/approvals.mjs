// The approval matrix (LEDGER 4rd, 4qp): org/approvals.json names, for
// every artefact that needs a sign-off, the matter it belongs to and
// the senior agent seat that approves it; the seat above it is the
// agent the org chart says it reports to. Never a person of ours.
import fs from 'node:fs';
import path from 'node:path';
import { REFUSED_BY } from './released-by.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';

export const PERSON_WORDS = [...REFUSED_BY, 'human', 'client', 'founder'];

export function loadApprovals(root) {
  return JSON.parse(fs.readFileSync(
    path.join(root, 'org', 'approvals.json'), 'utf8'));
}

/** The matter row of an artefact, or undefined (none needs no seat). */
export function matterOf(matrix, artifact) {
  return Object.entries(matrix.matters ?? {}).find(
    ([, m]) => m.artifacts.includes(artifact))?.[0];
}

/** The seat that approves `artifact` or a named decision (support-entry,
 * issue-reply, concept-go, launch-live...); throws when it has none. */
export function seatFor(matrix, artifact) {
  const m = matterOf(matrix, artifact) ?? matrix.decisions?.[artifact];
  if (!m) throw new Error(`approval: ${artifact} has no seat in the matrix`);
  return matrix.matters[m].seat;
}

/** The seat above `seat`, or null at the top (the final seat). */
export const nextSeat = (matrix, seat) => matrix.escalation?.[seat] ?? null;

/** The seat and every seat above it, lowest first. */
export function chainOf(matrix, seat) {
  const out = [];
  for (let s = seat; s && !out.includes(s); s = nextSeat(matrix, s)) {
    out.push(s);
  }
  return out;
}

/** Who decides an artefact after `returns` returns: its seat, then the
 * seat above after each `ROUNDS` more (the final seat stays). */
export function deciderOf(matrix, artifact, returns) {
  const chain = chainOf(matrix, seatFor(matrix, artifact));
  const step = Math.floor(returns / ROUNDS);
  return chain[Math.min(step, chain.length - 1)];
}

/** Whether `seat` may decide `artifact`: its seat or one above it. */
export const mayDecide = (matrix, artifact, seat) =>
  chainOf(matrix, seatFor(matrix, artifact)).includes(seat);

function seatProblems(at, seat, agents) {
  if (typeof seat !== 'string' || seat === '') return [`${at}: no seat`];
  if (PERSON_WORDS.includes(seat)) {
    return [`${at}: "${seat}" is a person, not an agent seat (4qp)`];
  }
  return agents.has(seat) ? []
    : [`${at}: seat "${seat}" is not an agent of the org chart`];
}

function matterProblems(id, m, agents, signOff) {
  const at = `matter ${id}`;
  const out = seatProblems(at, m.seat, agents);
  for (const c of m.consult ?? []) {
    out.push(...seatProblems(`${at} consult`, c, agents));
    if (c === m.seat) out.push(`${at}: consults its own seat`);
  }
  for (const a of m.artifacts ?? []) {
    if (!signOff.has(a)) out.push(`${at}: ${a} is not an artifact`);
    else if (signOff.get(a) !== m.seat) {
      out.push(`${at}: ${a} is signed off by ${signOff.get(a)}, `
        + `not ${m.seat}`);
    }
  }
  return out;
}

function coverProblems(matrix, arts) {
  const out = [];
  const none = new Set(matrix.noApproval ?? []);
  for (const a of arts) {
    const n = Object.values(matrix.matters ?? {}).filter(
      (m) => m.artifacts.includes(a.id)).length;
    if (a.signOff !== null && n !== 1) {
      out.push(`artifact ${a.id}: ${n === 0 ? 'no seat' : 'two matters'} `
        + 'in org/approvals.json');
    }
    if (a.signOff === null && (n > 0 || !none.has(a.id))) {
      out.push(`artifact ${a.id}: needs no sign-off, so it is listed `
        + 'under noApproval and in no matter');
    }
    if (a.signOff !== null && none.has(a.id)) {
      out.push(`artifact ${a.id}: signed off, yet listed as noApproval`);
    }
  }
  return out;
}

function chainProblems(matrix, orgAgents) {
  const out = [];
  const up = new Map(orgAgents.map((a) => [a.id, a.reportsTo]));
  for (const [seat, next] of Object.entries(matrix.escalation ?? {})) {
    if (!up.has(seat)) out.push(`escalation ${seat}: not an agent`);
    else if ((next ?? null) !== up.get(seat)) {
      out.push(`escalation ${seat}: goes to ${next}, the org chart says `
        + `${up.get(seat)}`);
    }
  }
  for (const m of Object.values(matrix.matters ?? {})) {
    if (!(m.seat in (matrix.escalation ?? {}))) {
      out.push(`matter seat ${m.seat}: no escalation entry`);
    }
  }
  return out;
}

/** Problems of org/approvals.json against the catalogue and the org. */
export function checkApprovals(matrix, arts, org) {
  const agents = new Set(org.agents.map((a) => a.id));
  const signOff = new Map(arts.map((a) => [a.id, a.signOff]));
  const out = [];
  for (const k of ['maxReturns', 'maxConsults']) {
    if (k in matrix) {
      out.push(`approvals: ${k}: no cap or second number of rounds here `
        + '(LEDGER 5dg)');
    }
  }
  for (const [id, m] of Object.entries(matrix.matters ?? {})) {
    out.push(...matterProblems(id, m, agents, signOff));
  }
  for (const [d, m] of Object.entries(matrix.decisions ?? {})) {
    if (!matrix.matters?.[m]) out.push(`decision ${d}: matter ${m} unknown`);
    if (signOff.has(d)) out.push(`decision ${d}: is an artifact id`);
  }
  for (const id of matrix.noApproval ?? []) {
    if (!signOff.has(id)) out.push(`noApproval: ${id} is not an artifact`);
  }
  return [...out, ...coverProblems(matrix, arts),
    ...chainProblems(matrix, org.agents)];
}
