// What the client sent is added to the chat as it stands now: a write
// that finds the chat moved on reads it again, so no word and no file is
// refused or written over.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingMustRow, marketingOrderJob }
  from "./legal-must-rows";
import type { MarketingStore } from "../ports";

type State = MarketingIntakeChatState;
type Saved = { ok: true } | { ok: false; code: string; message: string };

export type MarketingChatIo = {
  load: (ref: string) => Promise<{ ok: true; record: State }
    | { ok: false; code: string; message: string }>;
  save: (next: State, base: State) => Promise<Saved>;
};

/** The chat with `change` made to it, as it was written. */
export async function marketingAdded(io: MarketingChatIo, ref: string,
  change: (now: State) => State): Promise<{ ok: true; state: State }
  | { ok: false; code: string; message: string }> {
  // each miss means another write landed, so it ends
  for (;;) {
    const now = await io.load(ref);
    if (!now.ok) return now;
    const w = await io.save(change(now.record), now.record);
    if (w.ok) {
      const on = await io.load(ref);
      return on.ok ? { ok: true, state: on.record } : on;
    }
    if (w.code !== "changed") return w;
  }
}

const AFTER_APPROVING = "the client wrote after approving";

/** Adds what the client sent to a chat, whatever became of it meanwhile:
 * approved and unpaid, it opens again; paid, the words are kept and one
 * row tells our team. */
export async function marketingSpoken(d: { io: MarketingChatIo;
  store: MarketingStore; at: string;
  reopen: (reason: string) => Promise<{ ok: boolean }> }, ref: string,
change: (now: State) => State) {
  let closed = false;
  // it goes round only where another write shut or opened the chat
  for (;;) {
    let added = false;
    const r = await marketingAdded(d.io, ref, (now) => {
      added = closed || now.status === "open";
      return added ? change(now) : now;
    });
    if (!r.ok) return r;
    const st = r.state;
    if (added) {
      if (!closed || st.status === "open") return r;
      return await rowed(d.store, st, d.at) ? r : { ok: false as const,
        code: "store-failed", message: "our team's row was not saved" };
    }
    // opened from elsewhere since: what was sent is still to be added
    if (st.status === "open") continue;
    const order = await d.store.get(st.client, "signup-order", st.order);
    // paid, or not ours to open again: kept on the record as it stands
    closed = order.ok && order.record.state === "paid"
      || !(await d.reopen(AFTER_APPROVING)).ok;
  }
}

async function rowed(store: MarketingStore, st: State, at: string) {
  // one row for all one message brought
  const id = marketingKeyedId("late-words", st.client, st.order, at);
  const r = await store.transaction(st.client, async (tx) => {
    const was = await tx.get(st.client, "task", id);
    return was.ok || was.code !== "not-found" ? was
      : tx.create(st.client, "task", marketingMustRow(st.client, id, at,
        `Late words (order ${st.order}): the client wrote after paying, `
        + "or while its payment was open. Read the chat and answer them.",
        await marketingOrderJob(tx, st.client, st.order)));
  });
  return r.ok;
}
