// LEDGER 4rh: formal Modern Standard Arabic unless the client asked
// for a dialect. A spoken word is a fault by default; with the
// client's ask for the Gulf variety it stands; punctuation rules hold.
import { describe, expect, it } from "vitest";
import {
  marketingArabicVariety, MarketingArabicVariety,
} from "../../contract/src/marketing-arabic-variety";
import { marketingArabicChatFaults } from "../src/chat";
import { marketingArabicRules } from "../src/rules";

const DIALECT = "هذا مو لكم، جرّبوا بعد شوي.";
const FORMAL = "هذا ليس لكم، جرّبوا بعد قليل.";

describe("the Arabic variety of a client", () => {
  it("is formal unless the client asked", () => {
    expect(marketingArabicVariety()).toBe("msa");
    expect(marketingArabicVariety({})).toBe("msa");
    expect(marketingArabicVariety({ arabicVariety: "gulf" })).toBe("gulf");
    expect(MarketingArabicVariety.options).toEqual(["msa", "gulf"]);
  });
  it("makes a spoken word a fault by default", () => {
    const f = marketingArabicChatFaults(DIALECT);
    expect(f.join(" ")).toMatch(/spoken-Arabic/);
    expect(marketingArabicChatFaults(DIALECT, "msa")).toEqual(f);
    expect(marketingArabicChatFaults(FORMAL)).toEqual([]);
  });
  it("lets the dialect stand once the client asked for it", () => {
    expect(marketingArabicChatFaults(DIALECT, "gulf")).toEqual([]);
  });
  it("still holds the punctuation rule for a dialect", () => {
    const r = marketingArabicRules([{ id: "x", ar: `${DIALECT},` }],
      "gulf");
    expect(r.map((x) => x.message).join()).toMatch(/Latin comma/);
    expect(r.some((x) => /spoken/.test(x.message))).toBe(false);
  });
});
