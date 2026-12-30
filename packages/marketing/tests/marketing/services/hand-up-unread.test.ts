// A hand-up whose reads fail says so: silence would read as no objection.
import { expect, it } from "vitest";
import { marketingOtherSides } from "../../../src/marketing/services/hand-up";

it("names what could not be read", async () => {
  const ops = { list: async () => ({ ok: false, message: "down" }) };
  const said = await marketingOtherSides(ops as never, "c", "t1",
    { artifact: "brand-guidelines", version: 1 });
  expect(said.map((s) => s.by)).toEqual(["code", "code"]);
  expect(said[0]!.words).toContain("document could not be read");
  expect(said[1]!.words).toContain("talks could not be read");
});
