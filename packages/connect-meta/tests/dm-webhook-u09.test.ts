// LEDGER 4hr: events reach the worker the moment they arrive; the
// agent answers within 15 minutes, escalates what it must not answer,
// and never answers its own replies.
import { describe, expect, it } from "vitest";
import { ANSWER_WITHIN_MS, answerLate, routeHook, type HookEvent }
  from "../src/dm-ops";

const at = "2027-01-05T03:07:00.000Z";
const ev = (over: Partial<HookEvent> = {}): HookEvent => ({ id: "m1",
  kind: "message", platform: "instagram", senderId: "u1", ownId: "own",
  text: "Do you open on Fridays?", receivedAt: at, ...over });
const route = (e: HookEvent, seen = new Set<string>(),
  sent: Set<string> = new Set()) => routeHook(e, seen, sent);

describe("the webhook route", () => {
  it("answers an ordinary question, due in 15 minutes at any hour", () => {
    expect(ANSWER_WITHIN_MS).toBe(15 * 60_000);
    expect(route(ev())).toEqual({ action: "answer",
      dueBy: "2027-01-05T03:22:00.000Z" });
  });
  it("is late one second after the 15 minutes, not before", () => {
    const due = "2027-01-05T03:22:00.000Z";
    expect(answerLate(due, "2027-01-05T03:22:00.000Z")).toBe(false);
    expect(answerLate(due, "2027-01-05T03:22:01.000Z")).toBe(true);
  });
  it.each([
    ["complaint", "This is a scam, I want to complain"],
    ["refund", "I want my money back"],
    ["health", "Is it safe in pregnancy?"],
    ["legal", "My lawyer will call you"],
    ["price-or-offer", "How much is the offer?"],
    ["angry", "Where is my order!!!"],
    ["complaint", "عندي شكوى"],
  ])("escalates %s to the client and account manager", (why, text) => {
    expect(route(ev({ text }))).toMatchObject({ action: "escalate", why });
  });
  it("loop guard: never answers the agency's own account", () => {
    expect(route(ev({ senderId: "own" })))
      .toEqual({ action: "ignore", why: "own-message" });
  });
  it("loop guard: never answers an echo or a reply it sent", () => {
    expect(route(ev({ echo: true })))
      .toEqual({ action: "ignore", why: "echo" });
    expect(route(ev(), new Set(), new Set(["m1"])))
      .toEqual({ action: "ignore", why: "our-reply" });
  });
  it("answers a repeated delivery once", () => {
    const seen = new Set<string>();
    expect(route(ev(), seen).action).toBe("answer");
    expect(route(ev(), seen))
      .toEqual({ action: "ignore", why: "duplicate" });
  });
});
