// The client's one yes to the whole brief (LEDGER 4lq): every answer is
// shown unshortened, the yes names exactly what was shown, and a change
// needs a new one.
import { describe, expect, it } from "vitest";
import {
  marketingBriefHash, marketingBriefShown,
} from "../../../src/marketing/services/intake-chat-brief";

const long = "We bake for offices and homes. ".repeat(20).trim();
const st = (value: string) => ({ service: "website",
  floor: { offer: { value }, contact: { value: "Sara, 0501234567" } },
  brief: { "The business": "A home bakery." },
  benchmarks: [{ handle: "@flourandfig", like: "close photos" }],
  deliverables: { list: ["1 landing page"] },
  orderForm: { areas: ["dubai", "sharjah"] } }) as never;

describe("the brief shown before the link", () => {
  it("holds every answer, the draft and the list, unshortened", () => {
    const shown = marketingBriefShown(st(long));
    for (const part of [long, "0501234567", "A home bakery.",
      "@flourandfig", "1 landing page", "dubai; sharjah"]) {
      expect(shown).toContain(part);
    }
  });
  it("has another hash once anything shown changes", () => {
    expect(marketingBriefHash(st(long)))
      .toBe(marketingBriefHash(st(long)));
    expect(marketingBriefHash(st(long)))
      .not.toBe(marketingBriefHash(st(`${long} And cakes.`)));
  });
});
