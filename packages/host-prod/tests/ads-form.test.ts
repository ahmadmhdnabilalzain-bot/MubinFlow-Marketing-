// CAM-03: the ads order form's record through the production host's
// database: ticked platforms with their ad accounts, goal, emirates,
// ad language, the client's own monthly ad budget kept apart from our
// fee, the package slot unpriced, and one record for each order.
import { describe, expect, it } from "vitest";
import { adsFormStore } from "../src/ads-form";
import { CLIENT, freshDb, host, OTHER } from "./kit";

const FIELDS = {
  platforms: [{ platform: "meta", adAccount: "act_1001" },
    { platform: "google", adAccount: null }],
  goal: "enquiries", emirates: ["dubai", "sharjah"],
  languages: ["english", "emirati-arabic"],
  monthlyAdBudgetAed: 6000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
const GOOGLE = { platform: "google", adAccount: null };
const OK = (r: { ok: boolean }) => expect(r.ok).toBe(true);

async function store() {
  const h = await host(await freshDb());
  return adsFormStore(h.db, h.time.iso);
}

describe("the ads form record", () => {
  it("keeps platforms, accounts, goal, emirates and language", async () => {
    const s = await store();
    OK(await s.save(CLIENT, "o-1", FIELDS));
    const r = (await s.read("o-1"))!;
    expect(r.platforms).toEqual(FIELDS.platforms);
    expect(r.goal).toBe("enquiries");
    expect(r.emirates).toEqual(["dubai", "sharjah"]);
    expect(r.languages).toEqual(["english", "emirati-arabic"]);
    expect(r.client).toBe(CLIENT);
  });
  it("keeps the client's ad budget apart from our fee", async () => {
    const s = await store();
    await s.save(CLIENT, "o-1", FIELDS);
    const r = (await s.read("o-1"))!;
    expect(r.adBudget).toEqual({ monthlyAed: 6000, paidTo: "platforms" });
    expect(JSON.stringify(r.package)).not.toContain("6000");
  });
  it("leaves the package slot unpriced", async () => {
    const s = await store();
    await s.save(CLIENT, "o-1", { ...FIELDS, tier: "grow" });
    expect((await s.read("o-1"))!.package)
      .toEqual({ tier: "grow", price: null });
    await s.save(CLIENT, "o-2", FIELDS);
    expect((await s.read("o-2"))!.package)
      .toEqual({ tier: null, price: null });
  });
  it("keeps one record for each order, the latest save", async () => {
    const s = await store();
    await s.save(CLIENT, "o-1", FIELDS);
    await s.save(CLIENT, "o-1", { ...FIELDS, goal: "sales",
      platforms: [GOOGLE], destination: null });
    await s.save(CLIENT, "o-2", FIELDS);
    expect(await s.orders()).toEqual(["o-1", "o-2"]);
    expect((await s.read("o-1"))!.goal).toBe("sales");
  });
  it("refuses another client's order and keeps the first", async () => {
    const s = await store();
    await s.save(CLIENT, "o-1", FIELDS);
    const r = await s.save(OTHER, "o-1", { ...FIELDS, goal: "sales",
      platforms: [GOOGLE], destination: null });
    expect(r).toMatchObject({ ok: false, code: "not-yours" });
    expect((await s.read("o-1"))!.goal).toBe("enquiries");
  });
  it("refuses a form that is not valid and keeps nothing", async () => {
    const s = await store();
    const bad = [{ ...FIELDS, platforms: [] },
      { ...FIELDS, emirates: ["riyadh"] },
      { ...FIELDS, monthlyAdBudgetAed: 0 },
      { ...FIELDS, monthlyAdBudgetAed: 12.5 },
      { ...FIELDS, languages: ["french"] },
      { ...FIELDS, platforms: [FIELDS.platforms[0], FIELDS.platforms[0]] }];
    for (const f of bad) {
      expect(await s.save(CLIENT, "o-9", f)).toMatchObject({
        ok: false, code: "invalid" });
    }
    expect(await s.read("o-9")).toBeUndefined();
  });
});
