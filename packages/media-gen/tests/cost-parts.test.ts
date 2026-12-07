import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FILM_TOKENS_PER_SECOND, GOOGLE_PRICES, IMAGE_TOKENS,
} from "../src/prices-google";
import { priceOf } from "../src/prices";

// The generation part of the product's cost table is worked from the
// adapters' own price tables, at the attempts the rules allow.
const table = JSON.parse(readFileSync(new URL(
  "../../contract/tests/fixtures/marketing-product/cost-table.json",
  import.meta.url), "utf8"));
const row = (kind: string) =>
  table.rows.find((r: { kind: string }) => r.kind === kind);
const part = (kind: string, id: string) =>
  row(kind).parts.find((p: { part: string }) => p.part === id);

describe("the generation figures of the cost table", () => {
  it("prices a picture at its output tokens, times the attempts", () => {
    const one = priceOf(GOOGLE_PRICES, "nano-banana-2.1:out-image",
      IMAGE_TOKENS["1K"]);
    for (const kind of ["image", "carousel"]) {
      const g = part(kind, "generation");
      expect(g.basis).toBe("price-table");
      expect(g.micros).toBe(one * g.attempts);
      expect(g.asOf).toBe(GOOGLE_PRICES.readAt);
    }
  });
  it("prices a second of film at its tokens, times the attempts", () => {
    const one = priceOf(GOOGLE_PRICES, "omni-1.2-flash:out-video",
      FILM_TOKENS_PER_SECOND["720p"]);
    const g = part("short-video", "generation");
    expect(g.micros).toBe(one * g.attempts);
    expect(g.asOf).toBe(GOOGLE_PRICES.readAt);
  });
  it("gives a carousel its own row, per slide", () => {
    expect(row("carousel")).toMatchObject({ craft: "carousel",
      per: "slide" });
  });
  it("keeps every other part a demonstration until it is set", () => {
    for (const r of table.rows) {
      for (const p of r.parts) {
        if (p.part !== "generation") {
          expect(p.basis).toBe("demonstration");
        }
      }
    }
  });
});
