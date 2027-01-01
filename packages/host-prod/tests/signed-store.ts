// A store holding any job's signed brief and one message of its client
// on each order, which a manager who rules is shown.
const ORDERS = ["o1", "S-1"];
export const signed = { get: async () =>
  ({ ok: false, code: "not-found", message: "none" }),
list: async (client: string, kind: string,
  keep?: (d: unknown) => boolean) => {
  const briefs = ORDERS.map((jobNumber) => ({ jobNumber,
    envelope: { artifact: "client-brief", status: "signed-off",
      version: 1, clientApproval: {} }, body: { goal: "sell more" } }));
  const said = [{ from: "client", text: "please",
    at: "2026-12-01T00:00:00Z" }];
  const records = kind === "document"
    ? briefs.filter((d) => !keep || keep(d))
    : kind === "job" ? []
      : ORDERS.map((order) => ({ client, order, turns: said }));
  return { ok: true, records: records.map((record) => ({ record })) };
} } as never;

/** A real store that also holds one chat message of any client. */
export function chatted(store: { list: unknown }, text: string): void {
  const s = store as { list: (...a: unknown[]) => unknown };
  const list = s.list.bind(store);
  s.list = async (...a: unknown[]) => a[1] === "intake-chat"
    ? { ok: true, records: ORDERS.map((order) => ({ record: {
      client: a[0], order, turns: [
        { from: "client", text, at: "2026-12-20T00:00:00Z" }] } })) }
    : list(...a);
}
