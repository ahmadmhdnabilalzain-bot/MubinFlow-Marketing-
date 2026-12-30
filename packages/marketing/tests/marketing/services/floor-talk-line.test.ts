// A piece's floor talks are a line (`p1`, `p1:2`): the newest is the one
// in hand.
import { describe, expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import { marketingFloorTalk }
  from "../../../src/marketing/services/talks-n-judge";

describe("the floor judge's talk", () => {
  it("is the newest of the piece's line", async () => {
    const talks = marketingTalkMemory();
    for (const id of ["p1", "p1:2"]) {
      await talks.put({ id } as never);
    }
    const got = await marketingFloorTalk({ talks } as never, { id: "p1",
      maker: "web-developer", open: undefined, version: "v2",
      at: "2026-12-27T00:00:00.000Z" });
    expect(got?.id).toBe("p1:2");
  });
});
