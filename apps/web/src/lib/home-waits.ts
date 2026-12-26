// What waits for the client on the home and on "What waits for me",
// named one by one. Pure: it takes the facts and writes no words.
import { orderNow } from "@payroll/marketing-client-api";
import { isPayStep } from "./step-action";

export type OwedOrder = { id: string; failed: boolean };
type Row = { id: string; state: string; stage: string;
  job: string | null };

/** Whether the checkout would take each unpaid order now. */
export type Payable = (order: string) => boolean;

/** The orders whose payment is the client's next step. */
export function owedOrders(rows: readonly Row[], paymentsOn: boolean,
  payable: Payable = () => true): OwedOrder[] {
  return rows.flatMap((o) => orderNow({ payment: o.state, job: o.job,
    kinds: [o.stage], paymentsOn, payable: payable(o.id) }).next === "pay"
    ? [{ id: o.id, failed: o.state === "payment-failed" }] : []);
}

/** A step of the client's own that a page takes now. */
export type DueStep = { id: string; line: "step" | "auto" | "flow";
  href: string };
type Step = { id: string; line: DueStep["line"]; href: string | null };

/** The client's steps across every order, one for each place they are
 * taken. A payment is counted with what is owed; a brief the queue
 * already asks for is counted there. */
export function dueSteps(rows: readonly { id: string }[],
  stepOf: (order: string) => Step | null | undefined,
  briefAsked = false): DueStep[] {
  const out = new Map<string, DueStep>();
  for (const { id } of rows) {
    const s = stepOf(id);
    if (!s?.href || isPayStep(s.id)) continue;
    if (briefAsked && s.href === "/client/brief") continue;
    out.set(s.href, { id: s.id, line: s.line, href: s.href });
  }
  return [...out.values()];
}

export type BannerKind = "several" | "pay" | "answers" | "docs" | "one" | "step"
  | "closed" | "ask" | "waiting-us" | "clear";

/** Which banner the home shows. Questions have their own tile: they
 * take the banner only when nothing else waits. */
export function bannerOf(f: { pay: number; asks: number;
  docs: boolean; questions: number; step?: boolean;
  /** Steps a page takes now; a step with none only names itself. */
  steps?: number; closed?: boolean; waitingUs?: boolean;
  /** Orders that wait for answers before they can be paid. */
  answers?: number }):
  { kind: BannerKind; things: number } {
  const things = f.pay + (f.answers ?? 0) + f.asks + (f.docs ? 1 : 0)
    + (f.steps ?? (f.step ? 1 : 0));
  if (things > 1) return { kind: "several", things };
  const kind: BannerKind = f.pay ? "pay" : f.answers ? "answers"
    : f.docs ? "docs"
    : f.asks ? "one" : f.step ? "step" : f.closed ? "closed"
      : f.questions > 0 ? "ask" : f.waitingUs ? "waiting-us" : "clear";
  return { kind, things };
}
