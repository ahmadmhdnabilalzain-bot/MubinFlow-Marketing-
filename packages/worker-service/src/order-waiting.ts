// Who a website order waits for: the one place that turns every waiting
// state (the step the flow stands at, and why its run stopped) into the
// party waited for. `team` is us; `owner` is a hold only the owner lifts.
import { isClientStep } from "./order-steps";
import type { OrderState } from "./types";

export type WaitedFor = "client" | "owner" | "team" | "time";
export type Waiting = { who: WaitedFor; why: string };

const OWNER = /held by the owner|review held|4ua|4oj/i;
const CLIENT = /client.{0,20}approv|one approval|then confirm it/i;

export function waitedFor(st: OrderState, why = ""): Waiting {
  if (st.until !== undefined) return { who: "time", why: "pick lock" };
  if (st.documents !== undefined) {
    return { who: "client", why: `approval of ${st.documents}` };
  }
  if (isClientStep(st.step)) return { who: "client", why: st.step };
  if (OWNER.test(why)) return { who: "owner", why };
  if (CLIENT.test(why)) return { who: "client", why };
  return { who: "team", why };
}
