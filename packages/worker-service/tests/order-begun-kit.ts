// A client with one job under way and a second, paid order of a service
// that no step names yet.
import { addClient, open } from "./kit";

export const CLIENT = "demo-bakery";
const AT = "2026-12-06T08:00:00.000Z";

export async function orderWorld(service: string) {
  const p = await open();
  await addClient(p, CLIENT);
  const s = p.ports.store;
  const made = async (r: Promise<{ ok: boolean; message?: string }>) => {
    const x = await r;
    if (!x.ok) throw new Error(x.message);
  };
  for (const [n, order] of [[1, "order-1"], [2, "order-2"]] as const) {
    const number = `C-0001-J00${n}`;
    const held = await s.get(CLIENT, "job", number);
    if (held.ok) continue;
    await made(s.create(CLIENT, "job", { client: CLIENT, number, n,
      kind: "other", title: order, order, openedAt: AT,
      openedBy: { kind: "system", id: "test" } } as never));
  }
  await made(s.create(CLIENT, "task", { id: crypto.randomUUID(),
    client: CLIENT, jobNumber: "C-0001-J001", agent: "account-manager",
    artifact: "client-brief", step: "start", version: 1, todo: "Start.",
    period: "2026-12-01-31d", createdAt: AT, state: "queued",
    builtFrom: [] } as never));
  const line = { kind: "service", description: "Work", quantity: 1,
    unitFils: 100, netFils: 100 };
  await made(s.create(CLIENT, "signup-order", { id: "order-2",
    client: CLIENT, service, paidAt: "2026-12-06T08:30:00.000Z",
    period: { start: "2026-12-01", end: "2026-12-31", days: 31 },
    tier: "standard", lines: [line], netFils: 100, grossFils: 100,
    state: "paid", notices: [], createdAt: AT } as never));
  const rows = async () => {
    const l = await s.list(CLIENT, "alarm");
    return l.ok ? l.records.map((x) => x.record)
      .filter((a) => a.subject === "no-step C-0001-J002") : [];
  };
  return { store: s, rows };
}
