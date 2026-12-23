// The team is told of a job's matter that reached its queue (a job that
// gave up or ran slow, an order whose settings cannot be read), by the
// host's own notification, at most one message for each matter.
import { marketingKeyedId } from "@payroll/marketing/marketing";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { RunnerStep } from "./runner-steps";

export const TOLD_KINDS = ["triage", "schedule-config-fault"];
const TOLD = "team-told";

type Matter = { client: string; kind: string; status?: string };

export async function tellTeam(records: ServiceRecords,
  notify: ProdHost["ports"]["notify"], at: string): Promise<number> {
  let told = 0;
  for (const { key, value: m } of
    await records.list<Matter>("senior-queue")) {
    if (!TOLD_KINDS.includes(m.kind) || (m.status ?? "open") !== "open"
      || await records.get(TOLD, key)) continue;
    const sent = await notify.put(m.client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["team-queue", m.kind],
      idempotencyKey: marketingKeyedId("team-matter", m.client, key) });
    // not sent: asked again at the next turn
    if (!sent.ok) continue;
    await records.put(TOLD, key, { at });
    told++;
  }
  return told;
}

export const teamNoticeStep = (h: ProdHost): RunnerStep => ({
  id: "team-notice", everyMs: 60_000, run: async () => {
    const n = await tellTeam(pgRecords(h.db, h.time.iso), h.ports.notify,
      h.time.iso());
    return n ? [{ told: n }] : [];
  } });
