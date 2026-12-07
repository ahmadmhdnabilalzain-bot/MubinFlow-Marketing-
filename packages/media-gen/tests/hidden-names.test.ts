import { describe, expect, it } from "vitest";
import { marketingHiddenNameIn } from "@payroll/contract";
import {
  ELEVEN_PRICES, FAL_PRICES, GOOGLE_PRICES, OPENAI_PRICES,
} from "../src";

// A client is never shown a model, a provider or a tool: every model
// and provider of the price tables is in the contract's list.
const TABLES = [ELEVEN_PRICES, FAL_PRICES, GOOGLE_PRICES, OPENAI_PRICES];

describe("the names a client never reads", () => {
  it("holds every provider of the adapters but a platform's own name",
    () => {
      for (const t of TABLES) {
        if (t.provider === "google") continue;
        expect(marketingHiddenNameIn(t.provider), t.provider)
          .not.toBeNull();
      }
    });
  it("holds every model of the price tables", () => {
    for (const t of TABLES) {
      for (const key of Object.keys(t.rows)) {
        // a generic row ("image:out", "music") names no model
        if (/^(image:|music$)/.test(key)) continue;
        expect(marketingHiddenNameIn(key), key).not.toBeNull();
      }
    }
  });
});
