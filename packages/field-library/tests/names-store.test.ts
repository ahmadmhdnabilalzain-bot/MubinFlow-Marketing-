// LEDGER 4me: the sector and city names are read from the client store,
// so a client reads English until their groups pass the gate.
import { MARKETING_CLIENT_ARABIC_GATED } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { CITIES } from "../src/cities";
import { LEAVES } from "../src/map";

const shown = (g: string) => MARKETING_CLIENT_ARABIC_GATED.includes(g);

describe("names read from the client store", () => {
  it("a sector name is its Arabic once gated, else its English", () => {
    for (const l of LEAVES) {
      if (shown("sectors")) expect(l.ar, l.id).not.toBe(l.en);
      else expect(l.ar, l.id).toBe(l.en);
    }
  });
  it("a city name is its Arabic once gated, else its English", () => {
    for (const c of CITIES) {
      if (shown("cities")) expect(c.ar, c.id).not.toBe(c.en);
      else expect(c.ar, c.id).toBe(c.en);
    }
  });
});
