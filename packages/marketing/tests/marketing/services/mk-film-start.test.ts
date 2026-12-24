// A film is never made from words alone: the plan refuses the kind and
// no route holds it.
import { describe, expect, it } from "vitest";
import { MARKETING_ASSET_KINDS } from "@payroll/contract";
import {
  MARKETING_MAKE_ROUTES, marketingMakeRoute,
} from "../../../src/marketing/services/make-routes";

describe("no film from words alone", () => {
  it("has no route for a film from words", () => {
    expect(MARKETING_ASSET_KINDS).toContain("film-from-words");
    expect(marketingMakeRoute(MARKETING_MAKE_ROUTES, "film-from-words",
      "any")).toBeNull();
  });
});
