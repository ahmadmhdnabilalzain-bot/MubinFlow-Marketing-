import { describe, expect, it } from "vitest";
import { signedUp, world } from "./kit";

describe("the study fee owes no answers", () => {
  it("is never held", async () => {
    const w = world();
    const { order } = await signedUp(w);
    expect(await w.flow.owed({ ...order, tier: "study",
      service: undefined, orderedServices: undefined })).toBeUndefined();
  });
});
