import { describe, expect, it } from "vitest";
import { orderNextHref, orderNow, type OrderFacts }
  from "../src/order-state";

const paid: OrderFacts = { payment: "paid", job: "J-a" };
/** Every state an order goes through, as facts and what is shown. */
const WALK: [string, OrderFacts, string, string, string | null][] = [
  ["ordered", { payment: "awaiting-payment", job: null },
    "payment-due", "received", "pay"],
  ["unpaid with a job", { payment: "awaiting-payment", job: "J-a" },
    "payment-due", "received", "pay"],
  ["payment failed", { payment: "payment-failed", job: "J-a" },
    "payment-failed", "received", "pay"],
  ["paid, no job", { payment: "paid", job: null },
    "received", "received", null],
  ["in progress", paid, "in-progress", "in-progress", null],
  ["waits for approval", { ...paid, approvalDue: true },
    "approval-due", "in-progress", "approve"],
  ["waits for an answer", { ...paid, questionDue: true },
    "question-due", "in-progress", "answer"],
  ["delivered", { ...paid, kinds: ["delivered"] },
    "delivered", "delivered", null],
  ["closed", { ...paid, kinds: ["delivered", "closed"] },
    "closed", "closed", null],
  ["refunded", { payment: "refunded", job: "J-a" },
    "refunded", "closed", null],
  ["payments off", { payment: "awaiting-payment", job: "J-a",
    paymentsOn: false }, "received", "received", null],
  ["not payable yet", { payment: "awaiting-payment", job: "J-a",
    payable: false }, "received", "received", null],
];

describe("one state for an order", () => {
  it.each(WALK)("%s", (_, facts, code, stage, next) => {
    expect(orderNow(facts)).toEqual({ code, stage, next });
  });

  it("never says in progress while a payment is owed", () => {
    // the planted fault: a job exists, so the old rule said in progress
    const planted = (f: OrderFacts) => f.job ? "in-progress" : "received";
    const owed: OrderFacts = { payment: "awaiting-payment", job: "J-a" };
    expect(planted(owed)).not.toBe(orderNow(owed).stage);
    expect(orderNow(owed).stage).toBe("received");
  });

  it("gives each action its own place", () => {
    const href = (f: OrderFacts) =>
      orderNextHref(orderNow(f), "c1", f.job);
    expect(href({ payment: "awaiting-payment", job: null }))
      .toBe("/checkout/c1");
    expect(href({ ...paid, approvalDue: true })).toBe("/client/job/J-a");
    expect(href({ ...paid, job: null, approvalDue: true }))
      .toBe("/client/waiting");
    expect(href({ ...paid, questionDue: true })).toBe("/client/chat");
    expect(href(paid)).toBeNull();
  });
});
