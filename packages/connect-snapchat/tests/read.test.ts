// Results: the days, each Spotlight, the audience; a figure Snapchat
// did not give is named, never 0; refusals; a 429 is honoured.
import { describe, expect, it } from "vitest";
import { CLIENT, at, json, link, me, rig } from "./kit";

const day = (d: string, f: Record<string, string | null>) => ({
  start_time: `${d}T00:00:00Z`, end_time: `${d}T23:59:59Z`,
  fields: Object.entries(f).filter(([, v]) => v !== null).map(
    ([k, v]) => ({ field: { field_name: k, report_dimension: "DEFAULT" },
      stats: [{ value: v }] })) });
const stats = (u: URL) => u.searchParams;

function snap(o: { days?: unknown[]; status?: number } = {}) {
  const asks: URL[] = [];
  const h = at("GET", /\/stats$/, (u) => {
    asks.push(u);
    if (o.status) return json(o.status, { error_code: "RATE" },
      { "retry-after": "90" });
    const p = stats(u);
    if (p.get("assetType") === "SPOTLIGHT") return json(200, {
      request_status: "SUCCESS", assets: [{ sub_request_status: "SUCCESS",
        asset_type: "SPOTLIGHT", asset_id: "W7_EDlXWTBiXAEEniNoMPwAAYaW",
        timeseries: [day("2026-12-01", { VIEWS: "40" })] }, {
        sub_request_status: "ERROR", asset_id: "BAD_SPOT_ID_1",
        error_message: "gone" }], paging: { next_page_id: "abc_123" } });
    if (p.get("breakdownDimensions")) return json(200, { assets: [{
      timeseries: [{ fields: [{ field: { field_name: "SUBSCRIBERS",
        report_dimension: "COUNTRY" }, stats: [{ dimension_breakdown:
        "AE", value: "70", percentage_value: "70" }] }] }] }] });
    return json(200, { request_status: "SUCCESS", assets: [{
      asset_type: "PROFILE", timeseries: o.days ?? [
        day("2026-12-01", { VIEWS: "100", SHARES: "5", SUBSCRIBES: "3",
          UNSUBSCRIBES: "1" }),
        day("2026-12-02", { VIEWS: "90", SHARES: null, SUBSCRIBES: "0",
          UNSUBSCRIBES: "0" })] }] });
  });
  return { asks, h };
}
const span = { platform: "snapchat" as const, from: "2026-12-01",
  to: "2026-12-02" };

describe("results", () => {
  it("gives the days, the Spotlights and the audience as data",
    async () => {
      const { asks, h } = snap();
      const r = rig([me, h]);
      await link(r);
      const out: any = await r.connector.readResults(CLIENT, span);
      expect(out.ok).toBe(true);
      expect(out.answer).toMatchObject({ asData: true,
        platform: "snapchat" });
      const d = out.answer.data;
      expect(d.days[0]).toEqual({ day: "2026-12-01", figures: {
        VIEWS: 100, SHARES: 5, SUBSCRIBES: 3, UNSUBSCRIBES: 1 } });
      expect(d.spotlights).toHaveLength(5); // paging stops at the cap
      expect(d.spotlightsComplete).toBe(false);
      expect(d.audience.COUNTRY).toEqual([{ value: "AE",
        subscribers: 70, percent: 70 }]);
      expect(d.source.readOn).toBe("2026-12-07");
      const first = asks[0]!;
      expect(first.searchParams.get("granularity")).toBe("DAY");
      expect(first.searchParams.get("startTime")).toBe("2026-12-01T00:00:00Z");
      expect(first.searchParams.get("endTime")).toBe("2026-12-03T00:00:00Z");
    });
  it("a figure Snapchat did not give is named, and is not 0",
    async () => {
      const { h } = snap();
      const r = rig([me, h]);
      await link(r);
      const d = ((await r.connector.readResults(CLIENT, span)) as any)
        .answer.data;
      expect(d.days[1].figures).not.toHaveProperty("SHARES");
      expect(d.notRead).toContainEqual(expect.objectContaining({
        what: "SHARES on 2026-12-02" }));
      expect(d.notRead.some((n: any) => /Spotlight BAD_SPOT/.test(n.what)))
        .toBe(true);
    });
  it("`read` answers results and audiences and refuses other questions",
    async () => {
      const { h } = snap();
      const r = rig([me, h]);
      await link(r);
      const q = (question: string) => r.connector.read(CLIENT, {
        client: CLIENT, platform: "snapchat", question,
        from: "2026-12-01",
        to: "2026-12-02" } as never);
      expect(((await q("audiences")) as any).answer.data.audience).toBeTruthy();
      expect((await q("results")).ok).toBe(true);
      expect(await q("pixels")).toMatchObject({ ok: false,
        code: "operation-not-offered" });
    });
  it("refuses a bad span and another platform", async () => {
    const { h } = snap();
    const r = rig([me, h]);
    await link(r);
    expect(await r.connector.readResults(CLIENT,
      { ...span, from: "2026-01-01" })).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.connector.readResults(CLIENT,
      { ...span, platform: "tiktok" })).toMatchObject({ ok: false });
  });
  it("a 429 is honoured: calls wait, then go on", async () => {
    const { asks, h } = snap({ status: 429 });
    const r = rig([me, h]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    const n = asks.length;
    expect(await r.connector.readResults(CLIENT, span)).toMatchObject({
      ok: false, code: "rate-limited" });
    expect(asks).toHaveLength(n);
    r.host.test.clock.advance(91_000);
    await r.connector.readResults(CLIENT, span);
    expect(asks.length).toBeGreaterThan(n);
  });
  it("not linked is said, not guessed", async () => {
    const r = rig();
    expect(await r.connector.readResults(CLIENT, span)).toMatchObject({
      ok: false, code: "not-linked" });
  });
});

describe("what Snapchat's pages do not show", () => {
  it("comments, replies, campaigns and the rest are refused", async () => {
    const r = rig();
    await link(r);
    const w = r.host.capabilities.worker;
    const k = { idempotencyKey: "key-12345678", platform: "snapchat" };
    for (const name of ["reply", "moderate", "boost", "createCampaign",
      "createAudience", "activate", "pause", "setAccountLimit"]) {
      expect(await (r.connector as any)[name](w, CLIENT, k))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
      expect(await (r.connector as any)[name]({}, CLIENT, k))
        .toMatchObject({ ok: false, code: "not-permitted" });
    }
    expect(await r.connector.listConversations(CLIENT, "snapchat"))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(await r.connector.readSpend(CLIENT, span)).toMatchObject({
      ok: false, code: "operation-not-offered" });
  });
});
