import { describe, expect, it } from "vitest";
import { MARKETING_REGISTRY } from "../src";
import {
  MARKETING_AWAITING_PACK as AWAITING,
  MARKETING_PENDING_PACK_FIX as PENDING,
  exampleProblems,
  templateProblems,
} from "./marketing-pack-checks";

const ids = Object.keys(MARKETING_REGISTRY)
  .filter((id) => !AWAITING.includes(id));

describe("template headings and section maps", () => {
  it("has artifacts to check", () => {
    expect(ids.length).toBeGreaterThan(0);
  });
  it.each(ids.filter((id) => !PENDING.includes(id)))(
    "%s: the template and the entry agree both ways",
    (id) => expect(templateProblems(id)).toEqual([]),
  );
  it.each(ids.filter((id) => PENDING.includes(id)))(
    "%s: is pending a pack fix, and still fails a check",
    (id) => expect(
      templateProblems(id).length + exampleProblems(id).length,
      `${id} passes now: remove it from MARKETING_PENDING_PACK_FIX`)
      .toBeGreaterThan(0),
  );
  it("the pending list names only registered ids", () => {
    for (const id of PENDING) expect(ids).toContain(id);
  });
});
