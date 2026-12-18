import { describe, expect, it } from "vitest";
import { marketingHiddenNameIn } from "@payroll/contract";
import {
  ELEVEN_PRICES, GOOGLE_CURRENT_PRICES, HIGGSFIELD_PRICES,
} from "../src";
import { genModelIds } from "../src";

// A client is never shown a model, a provider or a tool: every model
// and provider of the price tables is in the contract's list.
const TABLES = [ELEVEN_PRICES, GOOGLE_CURRENT_PRICES, HIGGSFIELD_PRICES];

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
  it("holds every allowed model, by every name the code uses", () => {
    for (const k of ["picture", "video"] as const) {
      for (const id of genModelIds(k)) {
        expect(marketingHiddenNameIn(id), id).not.toBeNull();
      }
    }
    for (const n of ["Muse Video 2.0", "Happy Wan", "Nano Banana 3"]) {
      expect(marketingHiddenNameIn(n), n).not.toBeNull();
    }
  });
});
