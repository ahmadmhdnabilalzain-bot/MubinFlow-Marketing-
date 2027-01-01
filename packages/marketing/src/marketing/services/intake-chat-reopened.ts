// A confirmed intake opened again: by the client's own reopen, or by
// the ads form being changed on its page (4gr, 4hn), which needs their
// new yes. An ad budget already agreed stays on the order until then.
import { marketingRowsKept } from "./intake-chat-brief";
import {
  marketingChatKey, type MarketingIntakeChatState,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingYesOnOrder } from "./intake-chat-yes";
import { marketingStandingPrint, marketingVerdictStands }
  from "./intake-verdict";

/** The chat with its confirmation and signed intake set aside. */
export function marketingReopenedState(st: MarketingIntakeChatState,
  why: string, at: string, said: string): MarketingIntakeChatState {
  const { confirmedAt: _c, signedRef: _s, briefYes: _y, ...rest } = st;
  const list = st.deliverables;
  return { ...rest, status: "open",
    ...(list ? { deliverables: { list: list.list,
      sha256: list.sha256 } } : {}),
    reopenings: [...(st.reopenings ?? []), { at, reason: why,
      ...(st.signedRef ? { supersededRef: st.signedRef } : {}) }],
    turns: [...st.turns, { from: "client" as const, at, text: said,
      event: true as const }] };
}

/** The form of an ads order was changed: the brief now shows the new
 * fields, the old yes is void and the client may say yes to it at once
 * (the brief's review stands: only the form's fields moved). */
export async function marketingFormChanged(store: MarketingStore,
  p: { client: string; order: string; fields: Record<string, unknown>;
    at: string }): Promise<void> {
  if (!await marketingYesOnOrder(store, p.client, p.order, null)) {
    throw new Error("the order's old yes was not set aside");
  }
  const key = marketingChatKey(p.client, "paid-social");
  const had = await store.get(p.client, "intake-chat", key);
  if (!had.ok && had.code !== "not-found") throw new Error(had.message);
  if (!had.ok || had.record.order !== p.order) return;
  const st = marketingRowsKept({ ...had.record, orderForm: p.fields });
  const open = st.status === "open" ? st : marketingReopenedState(st,
    "the ads form was changed", p.at, "[the client changed the ads form]");
  // a verdict that stood before our own line on the change stands after
  const next = open.review && marketingVerdictStands(had.record)
    ? { ...open, review: { ...open.review,
      print: marketingStandingPrint(open) } } : open;
  const w = await store.replace(p.client, "intake-chat", next,
    had.version);
  if (!w.ok) throw new Error(w.message);
}
