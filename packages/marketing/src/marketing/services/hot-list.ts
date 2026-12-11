// The daily hot list: a host view for the project manager, not an
// artifact. Open tasks across the clients served, blocked first with
// their reason, then due date, then the client's risk, then age.
import type {
  MarketingAgentId, MarketingStoredDocument, MarketingTask,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";

type Reads = Pick<MarketingStoreOps, "list">;
type Risk = "red" | "amber" | "green" | "unknown";
const RISK: Record<Risk, number> = { red: 0, amber: 1, green: 2,
  unknown: 3 };

/** One line of the hot list. */
export type MarketingHotRow = {
  client: string; task: string; agent: string; artifact: string;
  state: MarketingTask["state"]; blockedReason?: string;
  due?: string; risk: Risk; createdAt: string;
};

const lastDay = (period: string) => {
  const [y, m] = period.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};

/** The date a task is due: the earliest open item on the document it
 * works on, else that document's hand-off date, else the end of its
 * period. */
export function marketingTaskDue(t: MarketingTask,
  docs: MarketingStoredDocument[]): string {
  const d = docs.find((x) => x.envelope.artifact === t.artifact
    && x.envelope.version === t.version && x.key === t.key);
  const dates = [...(d?.envelope.openItems ?? []).map((o) => o.due),
    ...(d?.envelope.handOff ?? []).map((h) => h.by)]
    .filter((x): x is string => x !== undefined);
  return dates.sort()[0] ?? lastDay(t.period);
}

/** The colour of the client's latest status report, else unknown. */
export function marketingClientRisk(docs: MarketingStoredDocument[]):
  Risk {
  const latest = docs.filter((d) => d.envelope.artifact
    === "status-report").sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  const body = latest?.body as
    { overall?: { colour?: Risk } } | undefined;
  return body?.overall?.colour ?? "unknown";
}

const cmp = (a: MarketingHotRow, b: MarketingHotRow) => {
  const blocked = Number(b.state === "blocked")
    - Number(a.state === "blocked");
  return blocked
    || (a.due ?? "9999").localeCompare(b.due ?? "9999")
    || RISK[a.risk] - RISK[b.risk]
    || a.createdAt.localeCompare(b.createdAt)
    || a.task.localeCompare(b.task);
};

/** The agents who may read the hot list: those who plan the work. */
export const MARKETING_HOT_READERS: readonly MarketingAgentId[] =
  ["project-manager", "account-manager", "operations-manager"];

/** The open tasks of the given clients, in the order to work them. A
 * finished task is not on it. A client that cannot be read is left
 * out and named in `unread`. */
export async function marketingHotList(r: Reads, clients: string[]) {
  const rows: MarketingHotRow[] = [];
  const unread: string[] = [];
  for (const client of clients) {
    const [tasks, docs] = await Promise.all([r.list(client, "task"),
      r.list(client, "document")]);
    if (!tasks.ok || !docs.ok) { unread.push(client); continue; }
    const ds = docs.records.map((x) => x.record);
    const risk = marketingClientRisk(ds);
    for (const { record: t } of tasks.records) {
      if (t.state === "done" || t.state === "cancelled") continue;
      rows.push({ client, task: t.id, agent: t.agent,
        artifact: t.artifact, state: t.state,
        ...(t.blockedReason ? { blockedReason: t.blockedReason } : {}),
        due: marketingTaskDue(t, ds), risk, createdAt: t.createdAt });
    }
  }
  return marketingOk({ rows: rows.sort(cmp), unread });
}
