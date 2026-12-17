// Builds the graph of docs/flow-map/flow.json (LEDGER 4lx) from the
// shape in flow-graph-spec.mjs: each node's agents and models come
// from the agent files, each proof from its requirements, probed.
import fs from 'node:fs';
import path from 'node:path';
import { NODES, EDGES } from './flow-graph-spec.mjs';
import { GREQS } from './flow-graph-reqs.mjs';
import { REQS } from './flow-map-reqs.mjs';
import { requirementInfo } from './flow-map-probe.mjs';
import { modelOf } from './flow-map-roles.mjs';
import { codeAgents } from './flow-agent-code.mjs';

const allReqs = () => new Map([...Object.values(REQS).flat(), ...GREQS]
  .map((r) => [r.id, r]));

/** The requirements a graph element cites, probed; missing ids are
 * reported as unproven requirements with no probe. */
function proofOf(ids, ctx) {
  return ids.map((id) => {
    const r = ctx.reqs.get(id);
    if (!r) return { id, proven: false, probes: [],
      gap: `no requirement ${id} is defined` };
    ctx.seen[id] ??= requirementInfo(ctx.root, r, ctx.life, ctx.arts,
      ctx.extra);
    const i = ctx.seen[id];
    return { id: i.id, ledger: i.ledger, text: i.text, proven: i.proven,
      ...(i.soft ? { soft: true } : {}),
      probes: i.probes.map((p) => ({ label: p.label, test: p.test,
        problems: p.problems })), ...(i.gap ? { gap: i.gap } : {}) };
  });
}

const stateOf = (proof) => (proof.length === 0 ? 'unproven'
  : proof.every((p) => p.proven) ? 'proven'
    : proof.some((p) => p.proven) ? 'partial' : 'missing');

const CLIENT_SIDE = ['client', 'owner'];

/** Every role of a node, read from the code: the step's roles, the
 * maker, reviewers and sign-off of its artifacts, the roles named by
 * the gates, and the approvers drawn on it. Client and owner approvers
 * are people, kept apart as actors. */
function agentsFor(node, ctx) {
  const step = node.step ? ctx.steps.find((s) => s.id === node.step) : null;
  const approvers = NODES.filter((x) => x.parent === node.id)
    .map((x) => x.by);
  const roles = new Set([...(step?.agents ?? []).map((a) => a.role),
    ...(node.agents ?? []), ...approvers.filter((r) =>
      !CLIENT_SIDE.includes(r))]);
  for (const id of node.makers ?? []) {
    const a = ctx.arts.get(id);
    if (a?.producer) roles.add(a.producer);
  }
  for (const id of node.artifacts ?? []) {
    const a = ctx.arts.get(id);
    for (const r of [a?.producer, a?.signOff, ...(a?.reviewers ?? [])]) {
      if (r) roles.add(r);
    }
  }
  const code = codeAgents(ctx.root, node.codeAgents ?? [], ctx.arts);
  for (const r of code.roles) roles.add(r);
  const seats = node.seats === true ? ctx.seats?.seats ?? [] : [];
  const actors = [...new Set([...(step?.actors ?? []), ...(node.actors
    ?? []), ...approvers.filter((r) => CLIENT_SIDE.includes(r))])];
  return { problems: code.problems, actors,
    agents: [...[...roles].sort().map((role) => ({ role,
      model: modelOf(ctx.root, role) })), ...seats.map((x) => ({
    role: `council seat ${x.id}`, model: x.model }))] };
}

/** The graph: nodes with agents, artifacts and proof; edges with
 * their kind, label and proof. `steps` are the built steps. */
export function buildGraph(root, ctx0) {
  const ctx = { ...ctx0, root, reqs: allReqs(), seen: {} };
  const nodes = NODES.map((n) => {
    const who = n.kind === 'approval' ? { actors: [], agents: [] }
      : agentsFor(n, ctx);
    const proof = proofOf(n.reqs ?? [], ctx);
    if (n.seats === true && ctx.seats?.error) {
      proof.push({ id: 'seats', ledger: '4ly', proven: false, probes: [],
        text: 'the council seats are read from code',
        gap: `the council seats cannot be read: ${ctx.seats.error}` });
    }
    if (who.problems?.length > 0) {
      proof.push({ id: 'agents', ledger: '4lx', proven: false,
        text: 'every agent of the node is read from code', probes: [],
        gap: who.problems.join('; ') });
    } else if (['step', 'decision'].includes(n.kind)
      && who.agents.length === 0) {
      proof.push({ id: 'agents', ledger: '4lx', proven: false,
        text: 'every agent of the node is read from code', probes: [],
        gap: 'no agent of this node is read from code' });
    }
    const out = { id: n.id, kind: n.kind, label: n.label,
      ...(n.parent ? { parent: n.parent, by: n.by } : {}),
      ...(n.step ? { step: n.step } : {}),
      ...(n.col ? { col: n.col } : {}),
      ...(n.beside ? { beside: n.beside } : {}),
      ...(n.seats ? { seats: true } : {}),
      actors: who.actors,
      artifacts: n.artifacts ?? (ctx.steps.find((s) => s.id === n.step)
        ?.artifacts.map((a) => a.id) ?? []),
      agents: who.agents,
      state: n.kind === 'end' ? 'proven' : stateOf(proof), proof };
    return out;
  });
  const ids = new Set(nodes.map((x) => x.id));
  const edges = [...EDGES, ...NODES.filter((x) => x.parent).map((x) => ({
    from: x.parent, to: x.id, kind: 'approval' }))].map((x) => {
    if (!ids.has(x.from) || !ids.has(x.to)) throw new Error(
      `edge ${x.from} to ${x.to}: no such node`);
    const proof = proofOf(x.reqs ?? [], ctx);
    return { ...x, proof, state: proof.length === 0 ? 'proven'
      : stateOf(proof) };
  });
  return { nodes, edges };
}

/** Every element drawn red: what the graph reports as missing. */
export function graphGaps(g) {
  const out = [];
  for (const el of [...g.nodes.map((x) => ({ ...x, what: x.kind })),
    ...g.edges.map((x) => ({ ...x, id: `${x.from} to ${x.to}`,
      what: x.kind }))]) {
    for (const p of el.proof.filter((q) => !q.proven)) {
      out.push({ element: el.id, kind: el.what, requirement: p.id,
        gap: p.gap });
    }
  }
  return out;
}
