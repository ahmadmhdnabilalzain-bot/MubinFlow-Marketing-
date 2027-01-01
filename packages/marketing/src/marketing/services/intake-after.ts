// What a client sends after their yes is never refused or lost: unpaid,
// the chat opens again; paid, it is kept, our team has one row and the
// client is told that we read it.
import { marketingClientLine } from "@payroll/contract";
import { marketingCardRefusal } from "./card-words";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingWords } from "./chat-words";
import { marketingAdded, marketingSpoken,
  type MarketingChatIo } from "./intake-added";
import { marketingChatUnheld,
  type marketingChatCore } from "./intake-chat-core";
import { marketingReopenedState } from "./intake-chat-reopened";
import { stamp } from "./intake-chat-turn";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";
import { MARKETING_SAFE_ROAD } from "./intake-chat-watch";
import { marketingYesOnOrder } from "./intake-chat-yes";

type Core = ReturnType<typeof marketingChatCore>;

export function marketingAfterYes(d: MarketingIntakeChatDeps,
  core: Pick<Core, "load" | "save" | "keep">) {
  const { load, save, keep } = core;
  const io: MarketingChatIo = { load, save };

  /** The yes taken off the chat and its order; no turn is run. */
  async function shut(client: string, reason: string) {
    const card = marketingCardRefusal(reason);
    if (card) return card;
    const held = await load(client);
    const at = await stamp(d.ports);
    if (!held.ok) return marketingChatUnheld(held);
    const st = held.record;
    if (st.status === "open" || st.confirmedAt === undefined) {
      return marketingRefuse("not-confirmed", "the intake was never "
        + "confirmed: there is nothing to reopen");
    }
    const why = marketingWords(reason);
    if (why === "" || !at) return marketingRefuse("empty", "say why");
    // a payment page open on this yes closes first
    const open_ = await d.beforeChange?.();
    if (open_) return marketingRefuse("payment-page-open", open_);
    const { review: _r, ...open } = marketingReopenedState(st, why, at,
      `[the client reopened the confirmed intake: ${why}]`);
    // the first write takes the confirmation away: a run that dies
    // after it leaves the payment page shut
    const done = await keep({ ...open, ready: false }, st);
    if (!done.ok) return done;
    if (!await marketingYesOnOrder(d.ports.store, st.client, st.order,
      null)) return marketingRefuse("store-failed", "not reopened");
    const now = await load(client);
    return now.ok ? now : marketingChatUnheld(now);
  }

  /** The chat that takes a client's words or files, open or not. */
  async function takes(ref: string) {
    const held = await load(ref);
    if (!held.ok) return marketingChatUnheld(held);
    return held.record.safeRoad
      ? marketingRefuse("safe-road", MARKETING_SAFE_ROAD) : held;
  }

  const spoken = (ref: string, at: string,
    change: Parameters<typeof marketingSpoken>[2]) => marketingSpoken({
    io, store: d.ports.store, at,
    reopen: (why) => shut(ref, why) }, ref, change);

  /** Kept on a chat that stays as it is: say who reads it. */
  async function told(ref: string, at: string, words: string) {
    const said = marketingClientLine("app-client-chat.late-words", {});
    const line = said[/\p{Script=Arabic}/u.test(words) ? "ar" : "en"];
    const r = await marketingAdded(io, ref, (now) => ({ ...now,
      turns: [...now.turns, { from: "agent" as const, at, text: line }] }));
    return r.ok ? marketingOk({ state: r.state, say: line })
      : marketingRefuse("store-failed", r.message);
  }

  return { shut, takes, spoken, told };
}
