// What a held post's line says of the reason is one of our own sentences,
// whatever raw reason came back.
import { expect, it } from "vitest";
import { heldPost } from "../src/schedule-post-holds";

const UGLY = ["TypeError: Cannot read properties of undefined (ad_8812)",
  "the judge says: this is rubbish, see seat 7", "422 {\"id\":9}"];
const run = { s: { planned: { p1: { accountId: "a1",
  publishAt: "2026-12-28T08:00:00.000Z" } },
linked: [{ accountId: "a1", platform: "instagram" }] } } as never;

const line = (why: string) =>
  "We did not send your post for 28 Dec 2026 on Instagram: " + why
  + ". We are fixing it.";

it.each(UGLY)("says only that it was stopped for %s", (raw) => {
  const { en, ar } = heldPost(run, "p1", [raw]);
  expect(en).toBe(line("something on our side stopped it"));
  expect(ar).not.toContain(raw);
});

it.each([
  ["policy-barred", "it did not pass our checks"],
  ["flagged-f1", "it did not pass our checks"],
  ["release-attention-hold", "it did not pass our checks"],
  ["check-refused", "it did not pass our checks"],
  ["zernio-duplicate-content", "the platform refused it"],
  ["send-failed", "we could not send it yet"],
  ["no-switch", "something on our side stopped it"],
])("%s", (code, why) => {
  expect(heldPost(run, "p1", [code]).en).toBe(line(why));
});
