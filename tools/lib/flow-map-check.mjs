// What makes the flow map wrong (LEDGER 4ln): a stale file, a role
// whose pack is missing or fails, a step with no gate in code.

import { isUnwired } from './flow-map-probe.mjs';

/** Why a built map cannot stand; [] when it can. */
export function mapProblems(map) {
  const out = [];
  for (const s of map.steps) {
    const at = `step ${s.id}`;
    for (const a of s.artifacts.filter((x) => !x.inCatalogue)) {
      out.push(`${at}: artifact ${a.id} is not in the catalogue`);
    }
    if (s.requirements.length === 0) {
      out.push(`${at}: no requirement of the ledger is listed`);
    }
    for (const r of s.requirements) {
      if (!r.proven && r.probes.length === 0 && !r.gap) {
        out.push(`${at}: requirement ${r.id} has no probe and no gap text`);
      }
      for (const p of r.probes.filter(() => !r.soft)) {
        for (const why of p.problems.filter((x) => !isUnwired(x))) {
          out.push(`${at}: requirement ${r.id}: ${why}`);
        }
      }
    }
    if (s.inCode && !s.requirements.every((r) => r.proven)) {
      out.push(`${at}: marked in code but a requirement is not proven`);
    }
    for (const g of s.gates.filter((x) => !x.found)) {
      out.push(`${at}: gate ${g.fn} is not exported by ${g.file}`);
    }
  }
  const els = [...(map.graph?.nodes ?? []).map((x) => [x.id, x]),
    ...(map.graph?.edges ?? []).map((x) => [`${x.from} to ${x.to}`, x])];
  for (const [id, el] of els) {
    for (const q of el.proof) {
      if (q.soft) continue;
      for (const why of q.probes.flatMap((p) => p.problems)
        .filter((x) => !isUnwired(x))) {
        out.push(`graph ${id}: requirement ${q.id}: ${why}`);
      }
    }
    if (el.proof.length === 0 && el.kind !== 'end'
      && el.kind !== 'next' && el.kind !== 'approval' && el.from) {
      out.push(`graph ${id}: a ${el.kind} arrow with no proof`);
    }
  }
  for (const [role, r] of Object.entries(map.roles)) {
    if (!r.agentFile) out.push(`role ${role}: no agents/${role}/agent.md`);
    if (!r.model) out.push(`role ${role}: no model`);
    for (const id of r.packs) {
      const p = map.packs[id];
      if (!p?.exists) out.push(`role ${role}: pack ${id} is missing`);
      else if (p.validation === 'FAIL') {
        out.push(`role ${role}: pack ${id} fails validate-pack`);
      }
    }
  }
  return out;
}

/** Why the file on disk is not the map the code gives now. */
export function staleProblems(text, file) {
  return text === file ? [] : ['docs/flow-map/flow.json differs from ' +
    'what the code gives: run node tools/flow-map.mjs'];
}
