// LEDGER 4me: the ads order's lines are read from the gated store. Before
// a group's gate record passes, the Arabic place holds the English (the
// gate's list is emptied here, so this holds whatever is gated today).
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../org/client-arabic/gated.json", () => ({
  default: { gated: [] } }));

const AR = /[\u0600-\u06FF]/;

describe("ungated ads lines show the English", () => {
  it("never puts Arabic letters in either place", async () => {
    const { closedWords } = await import("../src/ads-close");
    const { catalogueReady } = await import("../src/ads-commerce");
    const { alertWords } = await import("../src/ads-crisis");
    const { warningWords, pausedWords } = await import("../src/ads-run");
    const { adviceWords } = await import("../src/ads-preflight");
    const { logoKitReadme } = await import("../src/logo-readme");
    const { launched, linkAccounts } = await import(
      "../src/ads-order-texts");
    const plan = { days: 3, totalAed: 90 } as never;
    const all = [closedWords(), catalogueReady(3, 1, 100, 200),
      alertWords("meta", 3, true), warningWords(10, 20),
      pausedWords("meta", "next-day", 5, plan),
      adviceWords({ creatives: [{ held: true, place: 1 }] } as never),
      launched(50), linkAccounts(["a", "b"])];
    for (const w of all) {
      expect(w.ar).toBe(w.en);
      expect(AR.test(w.en + w.ar)).toBe(false);
    }
    expect(AR.test(logoKitReadme())).toBe(false);
  });
});
