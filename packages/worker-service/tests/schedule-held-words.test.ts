// What a held post's line says of the reason is one of our own sentences,
// whatever raw reason came back.
import { expect, it } from "vitest";
import { heldPost } from "../src/schedule-post-holds";

const UGLY = ["TypeError: Cannot read properties of undefined (ad_8812)",
  "the judge says: this is rubbish, see seat 7", "zernio-422 {\"id\":9}"];
const run = { s: { planned: { p1: { accountId: "a1",
  publishAt: "2026-12-28T08:00:00.000Z" } },
linked: [{ accountId: "a1", platform: "instagram" }] } } as never;

it.each(UGLY)("says a fixed sentence for %s", (raw) => {
  const { en, ar } = heldPost(run, "p1", [raw]);
  expect(en).toBe("We did not send your post for 2026-12-28 on instagram: "
    + "it did not pass our checks. We are fixing it.");
  expect(ar).not.toContain(raw);
});
