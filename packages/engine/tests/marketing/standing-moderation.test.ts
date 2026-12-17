import { describe, expect, it } from "vitest";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { marketingRecordFits } from "../../src/marketing/standing-cover";
import { CLIENT, recordOf, TODAY } from "./outward-kit";

const cls = MARKETING_ACTION_CLASSES.find(
  (c) => c.id === "moderate-comment-in-listed-classes")!;

/** A reply-rules record that lists spam and abuse as moderation classes. */
const rec = (states: Record<string, string> = {}) => {
  const base = recordOf("reply-rules");
  return { ...base, states: { ...base.states, "reply classes": "faq",
    "moderation classes": "spam, abuse", ...states } };
};

const used = (r: { id: string }) => ({ record: r.id, client: CLIENT,
  period: `${TODAY.slice(0, 7)}-01-31d`, amountSpent: "0.00",
    actionsPerDay: [] });

const fits = (over: { record?: ReturnType<typeof rec> } = {}) => {
  const record = over.record ?? rec();
  return marketingRecordFits({ cls, client: CLIENT, level: 2,
    today: TODAY, platform: "instagram", item: "spam", record,
    usage: used(record), ...over } as never);
};

const code = (over: object = {}) => (fits(over as never) ?? { code: "ok" })
  .code;

describe("a moderation is covered only by a listed class", () => {
  it("covers a class the record lists", () => {
    expect(fits()).toBeNull();
    expect(fits({ item: "Abuse" } as never)).toBeNull();
  });
  it("refuses a class the record does not list", () => {
    expect(code({ item: "complaint" })).toBe("record-wrong-item");
  });
  it("does not take a reply class for a moderation class", () => {
    expect(code({ item: "faq" })).toBe("record-wrong-item");
  });
  it("refuses a record that lists no moderation class", () => {
    const base = rec();
    const states = Object.fromEntries(Object.entries(base.states)
      .filter(([k]) => k !== "moderation classes"));
    const record = { ...base, states };
    expect(code({ record })).toBe("invalid-request");
  });
  it("refuses an action that carries no class", () => {
    expect(code({ item: undefined })).toBe("record-wrong-item");
  });
});
