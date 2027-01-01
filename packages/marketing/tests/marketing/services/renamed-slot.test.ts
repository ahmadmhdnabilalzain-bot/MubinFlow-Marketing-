// A calendar's new number for an earlier slot is another key. Nothing
// re-keys the earlier documents, and no piece is read across numbers:
// the post side never did, and a task's inputs follow the same rule.
import { describe, expect, it } from "vitest";
import { make, put, rigged, SLOT } from "./two-orders-kit";

describe("a slot under a new number", () => {
  it("has no post from the signed work of its earlier number", async () => {
    const r = await rigged();
    const earlier = { key: "rim-202702-009" };
    await put(r, "content-calendar", "C-0001-J001");
    await put(r, "design-deliverable", "C-0001-J001", undefined, earlier);
    await put(r, "copy-deliverable", "C-0001-J001", undefined, earlier);
    const [got] = await make(r);
    expect(got).toMatchObject({ slot: SLOT, unsigned: true });
  });
});
