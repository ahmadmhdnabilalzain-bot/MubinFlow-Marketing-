// A paid order whose job has no port on this host must not run as
// nothing: it waits, and the team is told which port is missing. The
// client is told nothing.
import { missingPorts } from "./job-needs";
import { clearMatter, fileMatter } from "./team-matter";
import type { JobEnv, JobRan } from "./jobs";

const ADS = ["ads-order", "ads-run", "ads-close", "ads-report",
  "ads-figures", "ads-listen", "ads-commerce", "ads-crisis"];

/** The order jobs that do the work of a signed-up service. */
function jobsOf(service: string): readonly string[] {
  if (service.startsWith("web")) return ["website-order"];
  if (service === "logo-identity") return ["logo-order"];
  if (service === "search-optimisation") return ["search-order"];
  if (service === "organic-social") return ["social-order",
    "social-insights", "schedule-order"];
  return service === "paid-social" ? ADS : [];
}

export async function portMatters(e: JobEnv, client: string, at: string):
  Promise<JobRan[]> {
  const lacking = new Map(missingPorts(e.ports)
    .map((m) => [m.job, m.ports]));
  const got = await e.host.ports.store.list(client, "signup-order");
  if (!got.ok) throw new Error(`orders not read: ${got.message}`);
  const out: JobRan[] = [];
  for (const { record: o } of got.records) {
    if (o.state !== "paid" || o.replacedBy !== undefined) continue;
    const why = jobsOf(o.service ?? "").filter((j) => lacking.has(j)).map(
      (j) => `${j} cannot run: no ${lacking.get(j)!.join(", ")} is joined`);
    const key = `${client}/no-port/${o.id}`;
    if (why.length === 0) { await clearMatter(e, key); continue; }
    await fileMatter(e, key, {
      seat: "operations-manager", client, order: o.id, kind: "port-missing",
      at, reasons: why });
    out.push({ job: `port:${o.id}`, slot: "no-port", state: "held",
      why: why.join("; ") });
  }
  return out;
}
