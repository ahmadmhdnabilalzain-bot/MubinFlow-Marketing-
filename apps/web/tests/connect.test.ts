import { afterEach, describe, expect, it, vi } from "vitest";
import { CONSENT, handleOf, seatOf } from "../src/server/connect";
import { CONFIG, ENV, prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

// each test opens a whole production host with its own database: two to
// three seconds alone, more on a busy machine
vi.setConfig({ testTimeout: 30_000 });
const open: HostKit[] = [];
afterEach(async () => { while (open.length) await open.pop()!.close(); });

const j = (status: number, v: unknown) => ({ status, headers: {
  "content-type": "application/json" }, body: new TextEncoder()
  .encode(JSON.stringify(v)) });
/** A scripted X: the code is exchanged, the token names an account. */
const x = { posts: 0, forms: [] as string[] };
const http = async (r: { method: string; url: string; body?: unknown }) => {
  const u = new URL(r.url);
  if (u.pathname === "/2/oauth2/token") {
    return j(200, { access_token: "x-access-token-0001",
      refresh_token: "x-refresh-token-0001", expires_in: 7200,
      token_type: "bearer", scope: "tweet.read" });
  }
  if (u.pathname === "/2/users/me") {
    return j(200, { data: { id: "4242", username: "demobakery" } });
  }
  return j(404, { title: "Not Found" });
};
const CONF = { ...CONFIG, secrets: { ...CONFIG.secrets,
  "x-id": "X_APP_ID", "x-secret": "X_APP_SECRET" },
connectors: { ...CONFIG.connectors, x: { on: true, app: {
  idSecret: "x-id", secretSecret: "x-secret" } } } };
const env = { ...ENV, X_APP_ID: "x-app-id-0001",
  X_APP_SECRET: "x-app-secret-0001" };
const RETURN = "https://app.example.test/client/connect/x/return";
const CONF_META = { ...CONF, app: { origin: "https://app.example.test" } };

describe("the client's sign-in with a platform", () => {
  it("reads a handle from the address the client typed", () => {
    expect(handleOf("https://www.instagram.com/demobakery/"))
      .toBe("demobakery");
    expect(handleOf("https://x.com/@demobakery")).toBe("demobakery");
    expect(handleOf("@demobakery")).toBe("demobakery");
    expect(handleOf(undefined)).toBeUndefined();
  });

  it("never gives the session itself to a connector as a seat", () => {
    const s = seatOf("a".repeat(64));
    expect(s).toHaveLength(40);
    expect(s).not.toContain("aaaa");
  });

  it("sends the client to the platform, then links on return",
    async () => {
      const { kit } = await prodKit({ env, http: { x: http } }, CONF);
      open.push(kit);
      const go = await kit.connect.address({ client: "demo-bakery",
        platform: "x", session: "s".repeat(64), redirectUri: RETURN });
      if (!go.ok) throw new Error(go.message);
      const u = new URL(go.url);
      expect(u.host).toContain("x.com");
      expect(u.searchParams.get("redirect_uri")).toBe(RETURN);
      expect(go.url).not.toContain("x-app-secret-0001");
      const state = u.searchParams.get("state")!;
      const done = await kit.connect.complete({ client: "demo-bakery",
        platform: "x", session: "s".repeat(64), state, code: "abcd-1234",
        typed: "https://x.com/demobakery" });
      expect(done).toEqual({ ok: true });
      const c = await kit.ports.store.get("demo-bakery", "connection",
        "x");
      expect(c.ok && c.record.state).toBe("linked");
      expect(c.ok && c.record.consents[0]?.wording).toBe(CONSENT);
      const again = await kit.connect.complete({ client: "demo-bakery",
        platform: "x", session: "s".repeat(64), state, code: "abcd-1234" });
      expect(again.ok).toBe(false);
    });

  it("sends a Meta account to Meta, at the return address the host allows",
    async () => {
      const { kit } = await prodKit({ env }, CONF_META);
      open.push(kit);
      expect(kit.connect.returnId("instagram")).toBe("meta");
      const go = await kit.connect.address({ client: "demo-bakery",
        platform: "instagram", session: "s".repeat(64),
        redirectUri: "https://app.example.test/client/connect/meta/return",
        typed: "https://www.instagram.com/demobakery/" });
      if (!go.ok) throw new Error(go.message);
      expect(new URL(go.url).host).toContain("facebook.com");
      expect(go.url).not.toContain("meta-app-secret-1");
    });

  it("refuses a state that another client made", async () => {
    const { kit } = await prodKit({ env, http: { x: http } }, CONF);
    open.push(kit);
    const go = await kit.connect.address({ client: "demo-bakery",
      platform: "x", session: "s", redirectUri: RETURN });
    if (!go.ok) throw new Error(go.message);
    const state = new URL(go.url).searchParams.get("state")!;
    const stolen = await kit.connect.complete({ client: "demo-florist",
      platform: "x", session: "s", state, code: "abcd-1234" });
    expect(stolen.ok).toBe(false);
  });

  it("says a platform is not connected, by name, when it is off",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      const r = await kit.connect.address({ client: "demo-bakery",
        platform: "tiktok", session: "s", redirectUri: RETURN });
      expect(r).toMatchObject({ ok: false, code: "not-connected" });
      expect(!r.ok && r.message).toContain("connector:tiktok");
      expect(kit.connect.why("tiktok")).toContain("connector:tiktok");
    });

  it("unlinks: the credential is forgotten", async () => {
    const { kit } = await prodKit({ env, http: { x: http } }, CONF);
    open.push(kit);
    const go = await kit.connect.address({ client: "demo-bakery",
      platform: "x", session: "s", redirectUri: RETURN });
    if (!go.ok) throw new Error(go.message);
    const state = new URL(go.url).searchParams.get("state")!;
    await kit.connect.complete({ client: "demo-bakery", platform: "x",
      session: "s", state, code: "abcd-1234" });
    expect(await kit.connect.unlink({ client: "demo-bakery",
      platform: "x" })).toEqual({ ok: true });
    const c = await kit.ports.store.get("demo-bakery", "connection", "x");
    expect(c.ok && c.record.state).not.toBe("linked");
  });
});
