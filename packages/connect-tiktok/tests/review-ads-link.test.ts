// TikTok advertising is linked from its own sign-in: the content token
// never reaches advertising, and only the advertiser the client entered
// is reached.
import { describe, expect, it } from "vitest";
import {
  adsSignedIn, at, CLIENT, consents, json, REDIRECT, rig, SEAT, signedIn,
  tokens, user,
} from "./kit";

const REPORT = "/open_api/v2.0/report/integrated/get/";
const ask = { platform: "tiktok-ads", from: "2026-12-01",
  to: "2026-12-02" };
const empty = () => at("GET", REPORT, () => json(200, { code: 0,
  message: "OK", data: { list: [], page_info: { total_page: 1 } } }));

const plan = (advertiserId: string) => ({ id:
  "7d0a0000-0000-4000-8000-0000000000e9", client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "sales", total: "400.00",
    budget: { amount: "50.00", per: "day" }, schedule: {
      start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-12T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { pixel: "P1", conversion: "SHOPPING",
      utm: {} } }, platform: { platform: "tiktok-ads", settings: {
    limit: "500.00", advertiserId, locationIds: ["290557"],
    posts: { [CR]: "7100" }, identityType: "TT_USER", identityId: "id1",
    landingUrl: "https://a.example.ae/x" } } });
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";

async function content() {
  const r = await rig([tokens({ scope: ["user.info.basic",
    "user.info.profile", "4"] }).h, user(), empty()]);
  await signedIn(r);
  return r;
}
const read = (r: any, account?: string) => r.connector.readSpend(CLIENT,
  { ...ask, ...(account ? { account } : {}) } as never);

describe("the advertising link", () => {
  it("a content link alone reads no spend", async () => {
    const r = await content();
    const n = r.seen.length;
    expect(await read(r, "7001")).toMatchObject({ ok: false,
      code: "not-linked" });
    expect(r.seen).toHaveLength(n);
  });
  it("has its own token and connection; content keeps its own",
    async () => {
      const r = await content();
      await adsSignedIn(r, "7001");
      expect(await read(r)).toMatchObject({ ok: true });
      expect(r.seen.at(-1)!.headers["access-token"]).toMatch(/^ads-/);
      const a = await r.host.ports.store.get(CLIENT, "connection",
        "tiktok-ads");
      const b = await r.host.ports.store.get(CLIENT, "connection",
        "tiktok");
      expect(a.ok && b.ok && a.record.secretRef !== b.record.secretRef)
        .toBe(true);
    });
  it("reaches no advertiser the client did not enter", async () => {
    const r = await content();
    await adsSignedIn(r, "7001");
    const n = r.seen.length;
    expect(await read(r, "123456")).toMatchObject({ ok: false,
      code: "not-permitted" });
    expect(r.seen).toHaveLength(n);
  });
  it("is not kept for an advertiser the sign-in does not reach",
    async () => {
      const r = await content();
      const a: any = await r.signIn.ads.address(CLIENT, { seat: SEAT,
        redirectUri: REDIRECT });
      expect(await r.signIn.ads.complete(r.host.capabilities.link, CLIENT,
        { state: a.state, authCode: "AUTH-1", seat: SEAT, consents,
          advertiserId: "999", accountLabelData: "B" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect((await r.host.ports.store.get(CLIENT, "connection",
        "tiktok-ads")).ok).toBe(false);
    });
  it("unlinking it leaves the content link", async () => {
    const r = await content();
    await adsSignedIn(r, "7001");
    expect(await r.connector.unlink(r.host.capabilities.link, CLIENT,
      "tiktok-ads")).toMatchObject({ ok: true });
    expect(await read(r)).toMatchObject({ ok: false, code: "not-linked" });
    const b: any = await r.host.ports.store.get(CLIENT, "connection",
      "tiktok");
    expect(b.record.state).toBe("linked");
  });
});

describe("the content sign-in", () => {
  const start = async (over: object) => {
    const r = await rig([tokens().h, user()]);
    return { r, a: await r.signIn.address(CLIENT, { seat: SEAT,
      redirectUri: REDIRECT, ...over }) as any };
  };
  it("refuses a return address that was not allowed", async () => {
    const { a } = await start({ redirectUri: "https://evil.example/cb" });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("binds the state to the seat and the account to the client",
    async () => {
      const { r, a } = await start({});
      const go = (over: object) => r.signIn.complete(
        r.host.capabilities.link, CLIENT, { state: a.state, seat: SEAT,
          code: "CODE-123456", accountLabelData: "B", consents,
          expectedHandle: "demobakery", ...over } as never);
      expect(await go({ seat: "seat-2" })).toMatchObject({ ok: false });
      expect(await go({ expectedHandle: undefined }))
        .toMatchObject({ ok: false });
      expect(await go({ expectedHandle: "another" }))
        .toMatchObject({ ok: false });
      expect((await r.host.ports.store.get(CLIENT, "connection",
        "tiktok")).ok).toBe(false);
    });
});

describe("a link made for reading only", () => {
  it("makes no campaign and sends nothing", async () => {
    const r = await content();
    await adsSignedIn(r, "7001", ["4"], { readOnly: true });
    await r.host.ports.store.create(CLIENT, "audience-spec", { id: AUD,
      client: CLIENT, platform: "tiktok", name: "UAE", settings: {},
      source: "targeting", targeting: { locations: ["AE"], languages: [],
        interests: [] } });
    const n = r.seen.length;
    const made = await r.connector.createCampaign(
      r.host.capabilities.worker, CLIENT, { idempotencyKey:
        "read-only-0001", spec: plan("7001") } as never);
    expect(made).toMatchObject({ ok: false, code: "not-permitted" });
    expect((made as { message: string }).message).toContain("reading only");
    expect(r.seen).toHaveLength(n);
  });
});
