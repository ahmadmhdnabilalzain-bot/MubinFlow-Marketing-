import { describe, expect, it } from "vitest";
import { routeHook } from "../src/dm-ops";

const why = (text: string) => routeHook({ id: "m1", kind: "message",
  platform: "instagram", senderId: "u", ownId: "o", text,
  receivedAt: "2027-01-05T03:07:00.000Z" }, new Set(), new Set());

describe("words inside other words", () => {
  it.each(["Any issue with delivery today?", "Do you sell tissue boxes?",
    "A courtesy question"])("%s is not a legal matter", (t) => {
    expect(why(t).action).toBe("answer");
  });
  it.each(["I will sue you", "See you in court", "I am suing"])(
    "%s still goes to a person", (t) => {
      expect(why(t)).toMatchObject({ action: "escalate", why: "legal" });
    });
});
