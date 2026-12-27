// A watch that cannot read a platform's comments says so: an inbox
// nobody can open is never "nothing found".
import { describe, expect, it } from "vitest";
import { crisis } from "./ads-crisis-kit";
import { at, ORDER } from "./ads-kit";

describe("the crisis watch with no door", () => {
  it("says it cannot see, by platform", async () => {
    const r = await crisis({ blind: () => ["meta"] });
    expect(await r.watch(at(30))).toEqual([{ job: `ads-crisis:${ORDER}`,
      slot: at(30), state: "held",
      why: "cannot see the comments on meta" }]);
  });

  it("is quiet as before where it can read", async () => {
    const r = await crisis({ blind: () => [] });
    expect(await r.watch(at(30))).toMatchObject([{ state: "done" }]);
  });
});
