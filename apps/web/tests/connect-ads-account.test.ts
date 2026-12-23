// TikTok advertising from its own page: a reading-only link, made
// through the driver over the production host's real connector and a
// scripted TikTok. No call leaves the machine.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CONFIG, ENV, prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

const j = (v: unknown) => ({ status: 200, headers: {
  "content-type": "application/json" }, body: new TextEncoder()
  .encode(JSON.stringify(v)) });
const seen: string[] = [];
const http = async (r: { method: string; url: string }) => {
  const u = new URL(r.url);
  seen.push(`${r.method} ${u.host}${u.pathname}`);
  return j(u.pathname.endsWith("/oauth2/access_token/") ? { code: 0,
    message: "OK", data: { access_token: "ads-token-0001",
      advertiser_ids: ["7001"], scope: [4] } }
    : { code: 0, message: "OK", data: { list: [],
      page_info: { total_page: 1 } } });
};
const ORIGIN = "https://app.example.test";
const BACK = `${ORIGIN}/client/connect/tiktok-ads-account/return`;
const app = (p: string) => ({ idSecret: `${p}-id`,
  secretSecret: `${p}-secret` });
const conf = { ...CONFIG, app: { origin: ORIGIN },
  secrets: { ...CONFIG.secrets, "tt-id": "TT_ID", "tt-secret": "TT_SEC",
    "ttb-id": "TTB_ID", "ttb-secret": "TTB_SEC" },
  connectors: { tiktok: { on: true, app: app("tt"),
    adsApp: app("ttb") } } };
const env = { ...ENV, TT_ID: "content-app-0001", TT_SEC: "content-s-0001",
  TTB_ID: "business-app-0001", TTB_SEC: "business-s-0001" };
const MINE = "a".repeat(64), OTHER = "b".repeat(64);
const client = "demo-bakery", platform = "tiktok-ads";

let kit: HostKit;
beforeAll(async () => {
  kit = (await prodKit({ env, http: { tiktok: http } as never }, conf)).kit;
}, 60000);
afterAll(async () => { await kit?.close(); });

const address = (typed: string) => kit.connect.address({ client, platform,
  typed, session: MINE, redirectUri: BACK });
async function start(typed = "7001") {
  const go = await address(typed);
  if (!go.ok) throw new Error(go.message);
  const u = new URL(go.url);
  const state = u.searchParams.get("state")!;
  return { u, back: (session = MINE, more: object = { code: "AUTH-1" }) =>
    kit.connect.complete({ client, platform, session, state, typed,
      ...more }) };
}
const link = async () => {
  const r = await kit.ports.store.get(client, "connection", platform);
  return r.ok ? r.record.state : "none";
};

describe("tiktok advertising, its own door", () => {
  it("has its own return address and needs an account number", async () => {
    expect(kit.connect.returnId(platform)).toBe("tiktok-ads-account");
    expect(kit.connect.unnamed(platform, "@demobakery")).toBe(true);
    expect(await address("@demobakery")).toMatchObject({ ok: false,
      code: "bad-input" });
  });
  it("is refused in another session and keeps nothing", async () => {
    const { u, back } = await start();
    expect(u.host).toBe("business-api.tiktok.com");
    expect(u.searchParams.get("app_id")).toBe("business-app-0001");
    expect(await back(OTHER)).toMatchObject({ ok: false });
    expect(await link()).toBe("none");
  });
  it("keeps no link when the client said no", async () => {
    const { back } = await start();
    expect(await back(MINE, {})).toMatchObject({ ok: false });
    expect(await link()).toBe("none");
  });
  it("keeps no link for an account the sign-in does not reach",
    async () => {
      const { back } = await start("999");
      expect(await back()).toMatchObject({ ok: false });
      expect(await link()).toBe("none");
    });
  it("links for reading: spend is read, then it can be ended", async () => {
    const { back } = await start();
    expect(await back()).toEqual({ ok: true });
    expect(await link()).toBe("linked");
    const read = await kit.ports.connector.readSpend(client, { platform,
      from: "2026-12-01", to: "2026-12-02" });
    expect(read).toMatchObject({ ok: true, spend: [] });
    expect(seen.at(-1)).toContain("/report/integrated/get/");
    expect(await kit.connect.unlink({ client, platform }))
      .toEqual({ ok: true });
    expect(await link()).toBe("revoked");
  });
});
