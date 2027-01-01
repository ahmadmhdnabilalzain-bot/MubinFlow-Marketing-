// The team is told of a job's matter that reached its queue (a job that
// gave up or ran slow, an order whose settings cannot be read), and of a
// row both managers were silent on, by the host's own notification, at
// most one message for each.
import { TEAM_QUEUE } from "@payroll/contract";
import { marketingRowAtPerson } from "@payroll/engine/marketing";
import {
  marketingKeyedId, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";

/** Every kind on the queue is told, unless it is named here. */
export const NOT_TOLD: readonly string[] = [];
const TOLD = "team-told";
/** Our own matters are filed under this client. */
const OWN = "us";

type Matter = { client: string; kind: string; status?: string;
  at?: string;
  /** A second telling asked for, such as the day before a date. */
  again?: string };

export async function tellTeam(records: ServiceRecords,
  notify: ProdHost["ports"]["notify"], at: string): Promise<number> {
  let told = 0;
  for (const { key, value: m } of
    await records.list<Matter>(TEAM_QUEUE)) {
    if (NOT_TOLD.includes(m.kind) || (m.status ?? "open") !== "open") {
      continue;
    }
    // once for each opening: a matter filed again carries a new time
    const of = m.again ? `${m.at ?? ""}|${m.again}` : m.at ?? "";
    const was = await records.get<{ of?: string }>(TOLD, key);
    if (was && was.of === of) continue;
    // a record from before openings were told apart: it was announced
    if (was && was.of === undefined) {
      await records.put(TOLD, key, { at, of });
      continue;
    }
    const sent = await notify.put(m.client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["team-queue", m.kind],
      idempotencyKey: marketingKeyedId("team-matter", m.client,
        `${key}/${of}`) });
    // not sent: asked again at the next turn
    if (!sent.ok) continue;
    await records.put(TOLD, key, { at, of });
    told++;
  }
  return told;
}

/** Each row that has come to a person, once for each asking: the notice
 * names it, and the team's page holds its answers. */
export async function tellRowsAtPerson(records: ServiceRecords,
  notify: ProdHost["ports"]["notify"], store: MarketingStoreOps,
  clients: () => Promise<readonly string[]>, at: string): Promise<number> {
  let told = 0;
  const all = [...new Set([...await clients(), OWN])];
  // one client's bad record stops no other's rows, and is then said
  await eachClient(all, async (client) => {
    const rows = await store.list(client, "alarm",
      (a) => marketingRowAtPerson(a, at));
    if (!rows.ok) return;
    for (const { record: a } of rows.records) {
      const key = `row/${client}/${a.kind}/${a.subject}`;
      const was = await records.get<{ of?: string }>(TOLD, key);
      if (was?.of === a.raisedAt) continue;
      const sent = await notify.put(client, { to: { kind: "operator" },
        kind: "to-read", refersTo: ["team-queue", "row", a.subject],
        idempotencyKey: marketingKeyedId("team-matter", client,
          `${key}/${a.raisedAt}`) });
      if (!sent.ok) continue;
      await records.put(TOLD, key, { at, of: a.raisedAt });
      told++;
    }
  });
  return told;
}
