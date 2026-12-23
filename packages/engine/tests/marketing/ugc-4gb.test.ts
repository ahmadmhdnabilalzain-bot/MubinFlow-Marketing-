import { describe, expect, it } from "vitest";
import {
  marketingUgcAcceptClock, marketingUgcCancel, marketingUgcChatMessage,
  marketingUgcCheckFailed, marketingUgcClientClock,
  marketingUgcDeliverClock, marketingUgcPermitOk,
} from "../../src/marketing";

// 2026-12-14 is a Monday; the Gulf weekend is Saturday and Sunday.
describe("4gb: the chat hides contact details", () => {
  it("hides a phone number, an email and a link", () => {
    const m = marketingUgcChatMessage("Call +971 50 123 4567 or "
      + "sara@example.com or see https://insta.example/sara ok");
    expect(m.hidden).toEqual(["email", "link", "phone"]);
    expect(m.text).not.toMatch(/971|@|https/);
  });
  it("hides a spelled-out email and a bare domain", () => {
    expect(marketingUgcChatMessage("sara (at) mail (dot) com").hidden)
      .toEqual(["email"]);
    expect(marketingUgcChatMessage("my page: sara.com/me").hidden)
      .toEqual(["link"]);
  });
  it("keeps ordinary talk, dates and short numbers", () => {
    const t = "Shall we shoot on 17 December at 4 pm? 3 clips.";
    expect(marketingUgcChatMessage(t)).toEqual({ text: t, hidden: [] });
  });
});

describe("4gb: the clocks run in working days", () => {
  it("refunds in full after 3 days, warning then ban", () => {
    const i = { offeredAt: "2026-12-14T09:00:00Z", earlierStrikes: 0 };
    expect(marketingUgcAcceptClock({ ...i, now: "2026-12-16T09:00:00Z" }))
      .toEqual({ action: "wait" });
    expect(marketingUgcAcceptClock({ ...i, now: "2026-12-17T09:00:00Z" }))
      .toEqual({ action: "refund-in-full", creator: "warning" });
    expect(marketingUgcAcceptClock({ ...i, earlierStrikes: 1,
      now: "2026-12-17T09:00:00Z" }))
      .toEqual({ action: "refund-in-full", creator: "ban" });
  });
  it("does not count the weekend", () => {
    expect(marketingUgcAcceptClock({ offeredAt: "2026-12-17T09:00:00Z",
      now: "2026-12-21T09:00:00Z", earlierStrikes: 0 }))
      .toEqual({ action: "wait" });
  });
  it("a silent client loses the slot, with no refund", () => {
    expect(marketingUgcClientClock({ askedAt: "2026-12-14T09:00:00Z",
      now: "2026-12-17T09:00:00Z" }))
      .toEqual({ action: "slot-lost", refund: false });
    expect(marketingUgcClientClock({ askedAt: "2026-12-14T09:00:00Z",
      now: "2026-12-15T09:00:00Z" })).toEqual({ action: "wait" });
  });
  it("delivery is due within 5 days of the visit or receipt", () => {
    const base = { startedAt: "2026-12-14T09:00:00Z", earlierStrikes: 0 };
    expect(marketingUgcDeliverClock({ ...base,
      now: "2026-12-21T09:00:00Z" })).toEqual({ action: "wait" });
    expect(marketingUgcDeliverClock({ ...base,
      now: "2026-12-22T09:00:00Z" }))
      .toEqual({ action: "next-creator", creator: "warning" });
  });
  it("the shoot clock does not start before receipt", () => {
    expect(marketingUgcDeliverClock({ startedAt: null,
      now: "2027-03-01T09:00:00Z", earlierStrikes: 0 }))
      .toEqual({ action: "wait" });
  });
});

describe("4gb: checks, cancellations and the permit", () => {
  it("one reshoot, then the next creator", () => {
    expect(marketingUgcCheckFailed(1)).toBe("reshoot");
    expect(marketingUgcCheckFailed(2)).toBe("next-creator");
  });
  it("a creator's cancellation warns; a client's is paid", () => {
    expect(marketingUgcCancel("creator")).toEqual({ creator: "warning" });
    expect(marketingUgcCancel("client"))
      .toEqual({ clientPaysAsBooked: true });
  });
  it("an expired or missing permit suspends the creator", () => {
    const p = { number: "P-1", expiresOn: "2026-12-20" };
    expect(marketingUgcPermitOk({ ...p, today: "2026-12-20" })).toBe(true);
    expect(marketingUgcPermitOk({ ...p, today: "2026-12-21" })).toBe(false);
    expect(marketingUgcPermitOk({ number: " ", expiresOn: "2030-01-01",
      today: "2026-12-20" })).toBe(false);
  });
});
