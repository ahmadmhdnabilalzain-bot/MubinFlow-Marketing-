// A lowered budget the form refuses (below a platform's least) is said to
// the client with the least amount, and the team has a row, for the old
// amount still runs. A budget that saves closes it.
import { describe, expect, it } from "vitest";
import { adsFormStore } from "../src/ads-form";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const FIELDS = { platforms: [{ platform: "meta", adAccount: null },
  { platform: "tiktok", adAccount: null }], goal: "visits",
emirates: ["dubai"], languages: ["english"], monthlyAdBudgetAed: 12000,
tier: null, accounts: { "meta-page": "yes", "tiktok-identity": "yes" } };

describe("a budget lowered below a platform's least", () => {
  it("is refused with the least, and the team has a row", async () => {
    const h = await host(await freshDb());
    const forms = adsFormStore(h.db, h.time.iso);
    const rows = async () => (await pgRecords(h.db, h.time.iso).list<{
      status: string; reasons: string[] }>("senior-queue")).filter((x) =>
      x.key.includes("budget-below") && x.value.status === "open");
    expect(await forms.save(CLIENT, "o1", FIELDS)).toMatchObject({
      ok: true });
    const low = await forms.save(CLIENT, "o1",
      { ...FIELDS, monthlyAdBudgetAed: 6000 });
    expect(low).toMatchObject({ ok: false,
      why: expect.stringContaining("at least AED") });
    expect((await forms.read("o1"))!.adBudget.monthlyAed).toBe(12000);
    const got = await rows();
    expect(got).toHaveLength(1);
    expect(got[0]!.value.reasons[0]).toContain("AED 12000 still runs");
    // a first save refused, or a raise, raises no such row
    await forms.save(CLIENT, "o2", { ...FIELDS, monthlyAdBudgetAed: 100 });
    expect(await rows()).toHaveLength(1);
    await forms.save(CLIENT, "o1",
      { ...FIELDS, monthlyAdBudgetAed: 11100 });
    expect(await rows()).toEqual([]);
  });
});
