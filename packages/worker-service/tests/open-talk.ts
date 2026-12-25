// A talk between agents that is not confirmed, laid over a rig's store,
// for the walks that must not deliver while one is open.
import { marketingTalkOpen } from "@payroll/engine/marketing";

export function openTalk(e: unknown, client: string, order?: string) {
  const store = (e as { host: { ports: { store: Record<string, unknown> }
  } }).host.ports.store;
  // with `order`, an intake talk of that order's chat
  const talk = { ...marketingTalkOpen({ id: "talk-1", client,
    channel: order === undefined ? "consult" : "intake-review",
    opener: "copywriter", to: "seo-specialist",
    question: "Is the offer right?" }, "2026-12-01T00:00:00Z"),
  ...(order === undefined ? {} : { order }) };
  const state = { open: true };
  const list = store.list as ((...a: unknown[]) => unknown) | undefined;
  store.list = async (c: string, collection: string,
    keep?: (r: unknown) => boolean) => {
    if (collection !== "consult") {
      return list ? list.call(store, c, collection, keep)
        : { ok: true, records: [] };
    }
    const records = state.open && c === client && (!keep || keep(talk))
      ? [{ id: talk.id, record: talk }] : [];
    return { ok: true, records };
  };
  return { settle: () => { state.open = false; } };
}
