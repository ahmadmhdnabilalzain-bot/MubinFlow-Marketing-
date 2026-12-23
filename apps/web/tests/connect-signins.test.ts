// Every platform's sign-in, through the driver the client's pages use,
// over the production host's real connectors and scripted platforms:
// the address, then the return in the same session, and the same return
// in another session refused. No seat is passed by hand.
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CONFIG, ENV, prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

const j = (v: unknown, status = 200) => ({ status, headers: {
  "content-type": "application/json" }, body: new TextEncoder()
  .encode(JSON.stringify(v)) });
const ORIGIN = "https://app.example.test";
const SCOPES = ["youtube.upload", "youtube.force-ssl", "youtube.readonly",
  "yt-analytics.readonly", "business.manage"]
  .map((s) => `https://www.googleapis.com/auth/${s}`);
const token = (more: object = {}) => ({ access_token: "access-token-0001",
  refresh_token: "refresh-token-0001", expires_in: 7200,
  token_type: "bearer", ...more });
const PROFILE = randomUUID();

/** What each platform answers, by the end of the path asked. */
const ANSWERS: [RegExp, unknown][] = [
  [/x\.com\/2\/oauth2\/token/, token({ scope: "tweet.read" })],
  [/\/2\/users\/me/, { data: { id: "4242", username: "demobakery" } }],
  [/snapchat\.com\/login\/oauth2\/access_token/, token()],
  [/public_profiles\/my_profile/, { request_status: "SUCCESS",
    public_profile: { id: PROFILE, display_name: "Demo Bakery",
      snap_user_name: "demobakery" } }],
  [/oauth2\.googleapis\.com\/token/, token({ scope: SCOPES.join(" ") })],
  [/mybusinessaccountmanagement.*\/accounts/, { accounts: [{
    name: "accounts/111", accountName: "Demo", type: "PERSONAL" }] }],
  [/accounts\/111\/locations/, { locations: [{ name: "locations/222",
    title: "Demo Bakery" }] }],
  [/\/youtube\/v3\/channels/, { items: [{ id: "UCdemobakery0000",
    snippet: { title: "Demo Bakery" }, contentDetails: {
      relatedPlaylists: { uploads: "UUdemobakery0000" } } }] }],
  [/linkedin\.com\/oauth\/v2\/accessToken/, token()],
  [/organizationAcls/, { elements: [{ role: "ADMINISTRATOR",
    organization: "urn:li:organization:5515715", state: "APPROVED",
    roleAssignee: "urn:li:person:abc" }] }],
  [/organizations\/5515715/, { localizedName: "Demo Bakery",
    vanityName: "demobakery" }],
  [/tiktokapis\.com\/v2\/oauth\/token/, token({ open_id: "open-1",
    refresh_expires_in: 100_000,
    scope: "user.info.basic,user.info.profile,video.publish" })],
  [/tiktokapis\.com\/v2\/user\/info/, { error: { code: "ok" }, data: {
    user: { open_id: "open-1", display_name: "Demo Bakery",
      username: "demobakery" } } }],
  [/oauth\/access_token/, token()],
  [/me\/permissions/, { data: ["instagram_basic", "pages_show_list",
    "instagram_manage_insights", "pages_read_engagement",
    "read_insights"].map((p) => ({ permission: p, status: "granted" })) }],
  [/me\/accounts/, { data: [{ id: "1001", name: "demobakery",
    username: "demobakery", access_token: "page-token-0001",
    instagram_business_account: { id: "2001", username: "demobakery" } }] }],
];
const http = async (r: { url: string }) => {
  const hit = ANSWERS.find(([p]) => p.test(r.url));
  return hit ? j(hit[1]) : j({ message: `no route ${r.url}` }, 404);
};

const IDS = ["meta", "tiktok", "youtube", "gbp", "linkedin", "x",
  "snapchat"] as const;
const names = (id: string) => ({ idSecret: `${id}-id`,
  secretSecret: `${id}-secret` });
const conf = { ...CONFIG, app: { origin: ORIGIN },
  secrets: { ...CONFIG.secrets, ...Object.fromEntries(IDS.flatMap((id) =>
    [[`${id}-id`, `${id.toUpperCase()}_ID`],
      [`${id}-secret`, `${id.toUpperCase()}_SECRET`]])) },
  connectors: Object.fromEntries(IDS.map((id) =>
    [id, { on: true, app: names(id) }])) };
const env = { ...ENV, ...Object.fromEntries(IDS.flatMap((id) =>
  [[`${id.toUpperCase()}_ID`, `${id}-app-id-0001`],
    [`${id.toUpperCase()}_SECRET`, `${id}-app-secret-0001`]])) };

const TYPED: [string, string][] = [
  ["instagram", "https://www.instagram.com/demobakery/"],
  ["facebook", "https://www.facebook.com/demobakery"],
  ["tiktok", "https://www.tiktok.com/@demobakery"],
  ["youtube", "https://www.youtube.com/@demobakery"],
  ["linkedin", "https://www.linkedin.com/company/demobakery/admin/"],
  ["x", "https://x.com/demobakery"],
  ["snapchat", "https://www.snapchat.com/add/demobakery"],
  ["google-business-profile", "https://maps.example.test/demo-bakery"],
];
const MINE = "a".repeat(64), OTHER = "b".repeat(64);

let kit: HostKit;
beforeAll(async () => {
  const same = Object.fromEntries(IDS.map((id) => [id, http]));
  kit = (await prodKit({ env, http: same as never }, conf)).kit;
}, 60000);
afterAll(async () => { await kit?.close(); });

async function start(platform: string, typed: string) {
  const c = kit.connect;
  const go = await c.address({ client: "demo-bakery", platform, typed,
    session: MINE,
    redirectUri: `${ORIGIN}/client/connect/${c.returnId(platform)}/return` });
  if (!go.ok) throw new Error(go.message);
  const state = new URL(go.url).searchParams.get("state")!;
  return (session: string) => c.complete({ client: "demo-bakery",
    platform, session, state, code: "CODE-123456", typed });
}

describe.each(TYPED)("%s", (platform, typed) => {
  it("links in the session that started it", async () => {
    const back = await start(platform, typed);
    expect(await back(MINE)).toEqual({ ok: true });
  });
  it("is refused in another session", async () => {
    const back = await start(platform, typed);
    expect(await back(OTHER)).toMatchObject({ ok: false });
  });
});

describe("an address that names no account", () => {
  it.each([["tiktok", "https://vm.tiktok.com/ZSabc123/"],
    ["linkedin", "https://www.linkedin.com/in/a-person/"]])(
    "%s is said before the client is sent there", async (platform, typed) => {
      expect(kit.connect.unnamed(platform, typed)).toBe(true);
      expect(await kit.connect.address({ client: "demo-bakery", platform,
        typed, session: MINE,
        redirectUri: `${ORIGIN}/client/connect/${platform}/return` }))
        .toMatchObject({ ok: false, code: "bad-input" });
    });
});
