import { describe, expect, expectTypeOf, it } from "vitest";
import type { z } from "zod";
import {
  MarketingClientBrief,
  type MarketingArtifactId,
  type MarketingEntry,
  marketingSchemaFor,
} from "../src";

// These are checked by `tsc` (pnpm typecheck), not by the test run.
describe("types", () => {
  it("a misspelt id in a stage map does not compile", () => {
    const entry = { schema: MarketingClientBrief, sections: {}, header: [] };
    const ok = { "client-brief": entry } satisfies
      Partial<Record<MarketingArtifactId, MarketingEntry>>;
    const bad = {
      // @ts-expect-error "client-brif" is not an artifact id
      "client-brif": entry,
    } satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
    expect(Object.keys(ok).length + Object.keys(bad).length).toBe(2);
  });
  it("marketingSchemaFor returns the schema type of a registered id", () => {
    expectTypeOf(marketingSchemaFor("client-brief"))
      .toEqualTypeOf<typeof MarketingClientBrief>();
    expectTypeOf(marketingSchemaFor("anything" as string))
      .toEqualTypeOf<z.ZodType | undefined>();
  });
});
