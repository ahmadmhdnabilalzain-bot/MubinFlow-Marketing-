// The smallest set of real jobs that gives every agent a record: a
// greedy cover over the agents each route's documents name.
import fs from "node:fs";
import path from "node:path";
import { MARKETING_ARTIFACTS }
  from "../../packages/contract/src/marketing-org.ts";

export function jobCover(jobs, agents) {
  const left = new Set(agents);
  const out = [];
  for (;;) {
    const [best] = Object.entries(jobs)
      .map(([job, a]) => ({ job, adds: a.filter((x) => left.has(x)) }))
      .sort((x, y) => y.adds.length - x.adds.length);
    if (!best?.adds.length) break;
    out.push(best);
    for (const a of best.adds) left.delete(a);
  }
  return { jobs: out, uncovered: [...left] };
}

/** route id -> the agents who make, review or sign its documents. */
export function routeAgents(root) {
  const { services, routes } = JSON.parse(fs.readFileSync(
    path.join(root, "org", "services.json"), "utf8"));
  return Object.fromEntries(routes.map((r) => {
    const ids = new Set(services.filter((s) => r.services.includes(s.id))
      .flatMap((s) => s.artifacts).filter((a) => !r.skips.includes(a)));
    const agents = MARKETING_ARTIFACTS.filter((a) => ids.has(a.id))
      .flatMap((a) => [r.roles.producers[a.id] ?? a.producer,
        ...a.reviewers, r.roles.signers[a.id] ?? a.signOff]);
    return [r.id, [...new Set([r.lead, ...agents])].filter(Boolean)];
  }));
}
