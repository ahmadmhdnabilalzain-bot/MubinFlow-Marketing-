// Who buys (LEDGER 4zd): what the profile does not say yet is asked of
// the client once, in their messages. After a day, or at once when they
// are known to be away, the order goes on: it is researched and drafted,
// marked as ours to be confirmed. No order stops on an unanswered ask.
import { tell, type Ctx } from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import { hoursSince } from "./social-order-rules";

/** How long the client is given to answer before we draft. */
export const BUYER_WAIT_HOURS = 24;

// the parts of who buys, as the client is asked for them
const PARTS: Record<string, string> = { buyer: "who buys from you",
  today: "what they use today", cost: "what that costs them",
  difference: "why you are different" };

/** Whether making may go on. */
export async function buyerSettled(c: Ctx, away: boolean) {
  if (c.rec.made || c.rec.pieces.length) return true;
  const gaps = await c.p.buyerGaps?.(c.client, c.order) ?? [];
  if (!gaps.length) return true;
  if (!c.rec.buyerAsked) {
    c.rec.buyerAsked = c.at;
    await tell(c, "buyer-ask", "stage",
      socialLine("buyer-ask",
        { list: gaps.map((g) => PARTS[g] ?? g).join(", ") }),
      "/client/profile");
  }
  if (away || hoursSince(c.rec.buyerAsked, c.at) >= BUYER_WAIT_HOURS) {
    return true;
  }
  c.out.push({ job: `social-order:${c.order}`, slot: "buyer",
    state: "waiting-client" });
  return false;
}
