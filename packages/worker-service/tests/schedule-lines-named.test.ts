// Every line the scheduling service writes to a client, rendered with a
// real piece id and account id: neither is ever in the text.
import { describe, expect, it } from "vitest";
import * as say from "../src/schedule-order-texts";
import { postOf } from "../src/schedule-post-words";

const ID = "piece-6f3a9c2e-41b7", ACCOUNT = "acc_66f1c09ab2";
const state = { planned: { [ID]: { accountId: ACCOUNT,
  publishAt: "2026-12-28T08:00:00.000Z" } },
linked: [{ accountId: ACCOUNT, platform: "instagram" }] } as never;
const post = postOf(state, ID);
const range = { from: "2026-12-01", to: "2026-12-31" };
const figures = { reach: 10, engagements: 2, posts: 3, reachChange: 4 };

const LINES: Record<string, () => say.Words> = {
  linkAccounts: () => say.linkAccounts(["https://app.example/l/1"]),
  payFirst: () => say.payFirst(),
  calendarReady: () => say.calendarReady(3, "2026-12-28"),
  held: () => say.held(post, "it did not pass our checks"),
  posted: () => say.posted("2026-12-28", "instagram"),
  postYourself: () => say.postYourself(post),
  slotMoved: () => say.slotMoved(post, "2026-12-29 12:00"),
  partly: () => say.partly(post, "instagram", "facebook"),
  tiktokChoices: () => say.tiktokChoices("@kestrel"),
  campaignAsk: () => say.campaignAsk(50, 3),
  campaignNear: () => say.campaignNear(40, 50),
  campaignStopped: () => say.campaignStopped(50),
  report: () => say.report(range, figures),
  paidAndStarting: () => say.paidAndStarting(),
  paidAndWaiting: () => say.paidAndWaiting(),
};

describe("the scheduling service's client lines", () => {
  it("has every line the texts export", () => {
    expect(Object.keys(LINES).sort()).toEqual(Object.keys(say).sort());
  });

  it.each(Object.keys(LINES))("%s carries no id of ours", (name) => {
    const { en, ar } = LINES[name]!();
    for (const text of [en, ar]) {
      expect(text).not.toContain(ID);
      expect(text).not.toContain(ACCOUNT);
      expect(text).not.toMatch(/\{\w+\}/);
    }
  });

  it("names a post by its day and platform", () => {
    expect(say.postYourself(post).en)
      .toContain("your post for 28 Dec 2026 on Instagram");
  });
});
