import { describe, expect, it } from "vitest";
import {
  marketingSilenceOnAction, marketingSilenceWhen,
  type MarketingSilenceActionFacts,
} from "../../src/marketing";

const base: MarketingSilenceActionFacts = { payloadType: "post",
  classKind: "public", classId: "publish-post-made-after-calendar-release",
  persons: ["client"], shownAt: "2026-12-06T05:00:00.000Z",
  now: "2026-12-08T06:00:00.000Z", window: 48, regulated: false,
  notAfter: "2026-12-12T05:00:00.000Z" };
const why = (o: Partial<MarketingSilenceActionFacts>) => {
  const v = marketingSilenceOnAction({ ...base, ...o });
  return v.approved ? "approved" : v.why;
};

describe("silence on a held piece", () => {
  it("releases a post once its hours have passed", () => {
    expect(marketingSilenceOnAction(base)).toMatchObject({ approved: true,
      window: 48, hoursWaited: 49, at: "2026-12-08T05:00:00.000Z" });
  });
  it("waits while the hours have not passed, or exactly passed", () => {
    expect(why({ now: "2026-12-08T05:00:00.000Z" })).toBe("not-yet");
    expect(why({ now: "2026-12-08T04:00:00.000Z" })).toBe("not-yet");
  });
  it("needs the client to have been shown it", () => {
    expect(why({ shownAt: undefined })).toBe("not-shown");
  });
  it("never for a regulated client: a yes and an unsure both count", () => {
    expect(why({ regulated: true })).toBe("person-releases");
  });
  it("never for money, a reply or a message to customers", () => {
    expect(why({ classKind: "paid" })).toBe("spends-money");
    expect(why({ amount: "10.00" })).toBe("spends-money");
    expect(why({ classKind: "sent-to-people" })).toBe("to-customers");
    expect(why({ classId: "send-reply-in-listed-classes" }))
      .toBe("is-a-reply");
    expect(why({ payloadType: "reply" })).toBe("not-a-piece");
  });
  it("never when the operator is asked too", () => {
    expect(why({ persons: ["client", "operator"] })).toBe("operator-too");
    expect(why({ persons: [] })).toBe("operator-too");
  });
  it("honours the setting: never, and a bad number", () => {
    expect(why({ window: "never" })).toBe("window-never");
    expect(why({ window: 0 })).toBe("bad-window");
    expect(why({ window: 721 })).toBe("bad-window");
    expect(why({ window: undefined })).toBe("approved");
  });
  it("waits the client's own window: 48 by default, or 72", () => {
    const at = (h: number) => new Date(Date.parse(base.shownAt!)
      + h * 3_600_000).toISOString();
    expect(why({ window: undefined, now: at(25) })).toBe("not-yet");
    expect(why({ window: 24, now: at(47) })).toBe("not-yet");
    expect(why({ window: 72, now: at(49) })).toBe("not-yet");
    expect(why({ window: 72, now: at(73) })).toBe("approved");
  });
  it("lets a piece whose latest time passes first expire", () => {
    expect(why({ notAfter: "2026-12-08T04:00:00.000Z" })).toBe("lapsed");
    expect(why({ notAfter: "2026-12-08T05:30:00.000Z",
      now: "2026-12-08T06:00:00.000Z" })).toBe("lapsed");
  });
  it("says for a screen when, or why not", () => {
    expect(marketingSilenceWhen(base)).toEqual({ hours: 48,
      at: "2026-12-08T05:00:00.000Z" });
    expect(marketingSilenceWhen({ ...base, regulated: true }))
      .toMatchObject({ never: "person-releases" });
    expect(marketingSilenceWhen({ ...base, window: "never" }))
      .toMatchObject({ never: "window-never" });
    expect(marketingSilenceWhen({ ...base, notAfter:
      "2026-12-07T10:00:00.000Z" })).toMatchObject({ never: "lapsed" });
  });
});
