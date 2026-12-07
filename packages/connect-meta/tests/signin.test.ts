// The server's half of the sign-in: the address, the state, the
// exchange, the long-lived token, the link, and renewal.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { consents } from "./kit";
import { at, CLIENT, healthy, json, rig } from "./wkit";

const APP_ID = "424242", APP_SECRET = "s3cret-" + Math.random();
const REDIRECT = "https://app.example.com/connect/meta";
const SEAT = "seat-owner-1";

async function build(days = 60, withApp = true, echo = false) {
  const calls: URL[] = [];
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  let n = 0;
  const r = rig([...healthy(), at("GET", "oauth/access_token", (u) => {
    calls.push(u);
    n += 1;
    if (echo) return json(400, { error: { code: 100, message: `bad `
      + `${u.searchParams.get("client_secret")} ${u.searchParams
        .get("code")}` } });
    const kind = u.searchParams.get("grant_type") ? "LONG" : "SHORT";
    return json(200, { access_token: `${kind}-${n}-${"x".repeat(12)}`,
      expires_in: days * 86_400 });
  })], undefined, () => ({ redirectUris: [REDIRECT],
    ...(withApp ? { app } : {}) }));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal(APP_ID);
  app.secretRef = await seal(APP_SECRET);
  const link = r.host.capabilities.link;
  const go = async () => {
    const a: any = await r.signIn.address(CLIENT,
      { platform: "instagram", redirectUri: REDIRECT, seat: SEAT });
    return { a, finish: (extra: object = {}) => r.signIn.complete(link,
      CLIENT, { state: a.state, code: "CODE-123456", seat: SEAT,
        expectedHandle: "demobakery", accountLabelData: "Bakery",
        consents, ...extra } as never) };
  };
  return { r, calls, go, link };
}

describe("sign-in address", () => {
  it("names the permissions, a state and the return address",
    async () => {
      const { go } = await build();
      const { a } = await go();
      expect(a.ok).toBe(true);
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe(
        "https://www.facebook.com/v27.0/dialog/oauth");
      expect(u.searchParams.get("client_id")).toBe(APP_ID);
      expect(u.searchParams.get("redirect_uri")).toBe(REDIRECT);
      expect(u.searchParams.get("state")).toBe(a.state);
      expect(u.searchParams.get("scope")).toContain(
        "instagram_content_publish");
      expect(a.url).not.toContain(APP_SECRET);
    });
  it("with no application given it names what is missing", async () => {
    const { r } = await build(60, false);
    const a: any = await r.signIn.address(CLIENT, { platform: "instagram",
      redirectUri: REDIRECT, seat: SEAT });
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
    expect(a.message).toContain("platform-app");
  });
  it("refuses a return address that is not https", async () => {
    const { r } = await build();
    expect(await r.signIn.address(CLIENT, { platform: "instagram",
      redirectUri: "http://x.example/cb", seat: SEAT }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(await r.signIn.address(CLIENT, { platform: "instagram",
      redirectUri: "https://elsewhere.example/cb", seat: SEAT }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("sign-in return", () => {
  it("exchanges the code, makes it long-lived, links, notes the lapse",
    async () => {
      const { go, calls, r } = await build();
      const { finish } = await go();
      const a: any = await finish();
      expect(a.ok).toBe(true);
      expect(a.lapsesOn).toBe("2027-02-04");
      expect(calls).toHaveLength(2);
      expect(calls[0]!.searchParams.get("code")).toBe("CODE-123456");
      expect(calls[0]!.searchParams.get("redirect_uri")).toBe(REDIRECT);
      expect(calls[1]!.searchParams.get("fb_exchange_token"))
        .toMatch(/^SHORT-/);
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "instagram");
      expect(c.record).toMatchObject({ state: "linked",
        lapsesOn: "2027-02-04" });
      expect(JSON.stringify(c.record)).not.toContain(APP_SECRET);
      expect(JSON.stringify(c.record)).not.toContain("LONG-");
      const read: any = await r.connector.accountState(CLIENT,
        "instagram");
      expect(read.ok).toBe(true);
      const used = r.seen.filter((x) => x.url.includes("me/permissions"));
      expect(used[0]!.headers.authorization).toMatch(/^Bearer LONG-/);
    });
  it("the state is single-use, and another client's is refused",
    async () => {
      const { go, r, link } = await build();
      const { a, finish } = await go();
      expect((await finish() as any).ok).toBe(true);
      expect(await finish()).toMatchObject({ ok: false,
        code: "invalid-input" });
      const more = { code: "CODE-123456", seat: SEAT, expectedHandle:
        "demobakery", accountLabelData: "x", consents };
      expect(await r.signIn.complete(link, "other-client", { state:
        a.state, ...more } as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
      expect(await r.signIn.complete(link, CLIENT, { state: "made-up",
        ...more } as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
    });
  it("two completes at once: one passes", async () => {
    const { go, calls } = await build();
    const { finish } = await go();
    const [x, y]: any[] = await Promise.all([finish(), finish()]);
    expect([x.ok, y.ok].filter(Boolean)).toHaveLength(1);
    expect(calls).toHaveLength(2);
  });
  it("the seat that began it must be the seat that completes it",
    async () => {
      const { go, calls } = await build();
      const { finish } = await go();
      expect(await finish({ seat: "seat-other" })).toMatchObject({
        ok: false, code: "invalid-input" });
      expect(calls).toHaveLength(0);
      expect((await finish() as any).ok).toBe(true);
    });
  it("completing names the account the client entered", async () => {
    const { go, calls } = await build();
    const { finish } = await go();
    const none: any = await finish({ expectedHandle: undefined });
    expect(none).toMatchObject({ ok: false, code: "invalid-input" });
    expect(none.message).toContain("expectedHandle");
    expect(calls).toHaveLength(0);
    expect((await finish({ expectedPage: "Demo Bakery",
      expectedHandle: undefined }) as any).ok).toBe(true);
  });
  it("a state lapses after ten minutes", async () => {
    const { go, r } = await build();
    const { finish } = await go();
    r.host.test.clock.advance(11 * 60_000);
    expect(await finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("the secret never reaches a message", async () => {
    const { go } = await build(60, true, true);
    const { finish } = await go();
    const a: any = await finish();
    expect(a.ok).toBe(false);
    expect(a.message).toContain("[token]");
    expect(a.message).not.toContain(APP_SECRET);
    expect(a.message).not.toContain("CODE-123456");
  });
  it("a link to another account than entered is refused", async () => {
    const { go } = await build();
    const { finish } = await go();
    const a: any = await finish({ expectedHandle: "someoneelse" });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("@demobakery");
  });
});

describe("renewal", () => {
  it("says when it is due, exchanges again, and reports the lapse",
    async () => {
      const { go, r, link, calls } = await build(10);
      const { finish } = await go();
      await finish();
      const d: any = await r.signIn.due(CLIENT, "instagram", 14);
      expect(d).toMatchObject({ ok: true, due: true });
      const far: any = await r.signIn.due(CLIENT, "instagram", 3);
      expect(far.due).toBe(false);
      r.host.test.clock.advance(5 * 86_400_000);
      const n = calls.length;
      const a: any = await r.signIn.renew(link, CLIENT, "instagram");
      expect(a.ok).toBe(true);
      expect(calls.length).toBe(n + 1);
      expect(calls.at(-1)!.searchParams.get("fb_exchange_token"))
        .toMatch(/^LONG-/);
      expect(a.extended).toBe(true);
      expect(a.lapsesOn > "2026-12-17").toBe(true);
      expect(await r.signIn.renew({} as never, CLIENT, "instagram"))
        .toMatchObject({ ok: false, code: "not-permitted" });
    });
});
