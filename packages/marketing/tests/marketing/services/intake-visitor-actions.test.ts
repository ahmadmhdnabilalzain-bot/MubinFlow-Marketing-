// The visitor's actions are pairs the agent files, in the client's order;
// the chat is not ready while a website has the answer and no pairs.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeChatState } from "@payroll/contract";
import {
  marketingActionsFault, marketingActionsKept,
} from "../../../src/marketing/services/intake-chat-actions";

const AT = "2026-12-16T09:00:00.000Z";
const PAIRS = [{ action: "Book a visit", target: "0501234567" },
  { action: "See the menu", target: "/menu" }];
const chat = (value: string, actions?: typeof PAIRS,
  service = "website") => ({ service,
  floor: { action: { value, at: AT } },
  ...(actions ? { actions } : {}) }) as unknown as MarketingIntakeChatState;

describe("visitor actions", () => {
  it("are asked for while only the sentence is on file", () => {
    expect(marketingActionsFault(chat("book or call"))).toContain("actions");
    expect(marketingActionsFault(chat("x", PAIRS))).toBeUndefined();
    expect(marketingActionsFault(chat("x", undefined, "paid")))
      .toBeUndefined();
  });
  it("are kept in the client's order", () => {
    const kept = marketingActionsKept(chat("x"), chat("x"), PAIRS);
    expect(kept.actions).toEqual(PAIRS);
  });
  it("a pair with no target is not kept", () => {
    const kept = marketingActionsKept(chat("x"), chat("x"),
      [{ action: "Call", target: "" }]);
    expect(kept.actions).toBeUndefined();
  });
  it("go when the answer changes without a new list", () => {
    const kept = marketingActionsKept(chat("call", PAIRS),
      chat("email", PAIRS), undefined);
    expect(kept.actions).toBeUndefined();
  });
});
