import { describe, expect, it } from "vitest";
import {
  claim, enqueue, POST_KIND, POST_QUEUE_SETTINGS, postUnitOf,
} from "../src";
import { freshQueue, hand } from "./kit";

const P = { piece: "s1", platform: "instagram", accountId: "ig1",
  publishAt: "2026-12-22T15:30:00Z", fingerprint: "f1",
  caption: "Fresh bread", order: "o1", attempt: 0 };

describe("the post units", () => {
  it("queues a post once, however often it is asked", async () => {
    const db = await freshQueue(), now = hand();
    const a = await enqueue(db, now, postUnitOf("acme-co", P, now()));
    const b = await enqueue(db, now, postUnitOf("acme-co", P, now()));
    expect(a.created).toBe(true);
    expect(b.created).toBe(false);
    expect(b.unit.id).toBe(a.unit.id);
  });
  it("planted: a unit with no account is refused", () => {
    expect(() => postUnitOf("acme-co", { ...P, accountId: "" }, 0))
      .toThrow(/account/);
  });
  it("only two posts run at once for one client", async () => {
    const db = await freshQueue(), now = hand();
    for (const n of ["a", "b", "c"]) {
      await enqueue(db, now, postUnitOf("acme-co", { ...P, piece: n },
        now()));
    }
    const got = await claim(db, now, "w1", 5, POST_QUEUE_SETTINGS);
    expect(got.filter((u) => u.kind === POST_KIND)).toHaveLength(2);
  });
});
