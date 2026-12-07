import { describe, expect, it } from "vitest";
import { MARKETING_REGISTRY } from "../src";
import {
  MARKETING_AWAITING_PACK as AWAITING,
  MARKETING_PENDING_PACK_FIX as PENDING,
  exampleProblems,
} from "./marketing-pack-checks";

const ids = Object.keys(MARKETING_REGISTRY)
  .filter((id) => !AWAITING.includes(id));

describe("pack examples, section maps and fixtures", () => {
  it("has artifacts to check", () => {
    expect(ids.length).toBeGreaterThan(0);
  });
  it.each(ids.filter((id) => !PENDING.includes(id)))(
    "%s: the example, the map and the fixture agree",
    (id) => expect(exampleProblems(id)).toEqual([]),
  );
});
