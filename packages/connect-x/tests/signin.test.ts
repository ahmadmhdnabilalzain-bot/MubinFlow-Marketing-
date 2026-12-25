// The server's half of the sign-in: address with PKCE, a state that
// must match and is used once, the exchange with Basic, the link, and
// renewal with a single-use refresh token.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { at, CLIENT, consents, healthy, json, rig, text } from "./kit";

const APP_ID = "app-id-4242", APP_SECRET = "s3cret-" + Math.random();
const REDIRECT = "https://app.example.com/connect/x";

async function build(withApp = true, echo = false) {
  const forms: URLSearchParams[] = [], auths: string[] = [];
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  let n = 0;
  const r = rig([...healthy(), at("POST", "2/oauth2/token", (_u, q) => {
    const f = new URLSearchParams(text(q));
    forms.push(f); auths.push(q.headers.authorization ?? "");
    n += 1;
    if (echo) return json(400, { error: "invalid_request",
      error_description: `bad ${APP_SECRET} ${f.get("code")}` });
    return json(200, { token_type: "bearer", expires_in: 7200,
      access_token: `ACC-${n}-${"x".repeat(12)}`,
      refresh_token: `REF-${n}-${"y".repeat(12)}`, scope: "tweet.read" });
  })], () => withApp ? { app } : {});
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal(APP_ID);
  app.secretRef = await seal(APP_SECRET);
  const link = r.host.capabilities.link;
  const go = async () => {
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT });
    return { a, finish: (extra: object = {}) => r.signIn.complete(link,
      CLIENT, { state: a.state, code: "CODE-123456",
        accountLabelData: "Bakery", consents, ...extra }) };
  };
  return { r, forms, auths, go, link };
}

describe("sign-in address", () => {
  it("asks for the scopes with S256, a state, the return address",
    async () => {
      const { go } = await build();
      const { a } = await go();
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe("https://x.com/i/oauth2/authorize");
      const q = u.searchParams;
      expect(q.get("response_type")).toBe("code");
      expect(q.get("client_id")).toBe(APP_ID);
      expect(q.get("redirect_uri")).toBe(REDIRECT);
      expect(q.get("state")).toBe(a.state);
      expect(q.get("code_challenge_method")).toBe("S256");
      expect(q.get("scope")).toContain("offline.access");
      expect(q.get("scope")).toContain("tweet.write");
      expect(a.url).not.toContain(APP_SECRET);
    });
  it("names what is missing without an application, refuses http",
    async () => {
      const { r } = await build(false);
      const a: any = await r.signIn.address(CLIENT,
        { redirectUri: REDIRECT });
      expect(a).toMatchObject({ ok: false, code: "not-linked" });
      expect(a.message).toContain("platform-app");
      const b = await build();
      expect(await b.r.signIn.address(CLIENT, { redirectUri:
        "http://x.example/cb" })).toMatchObject({ ok: false,
        code: "invalid-input" });
    });
});

describe("sign-in return", () => {
  it("a wrong state is refused and nothing is sent", async () => {
    const { r, go, link } = await build();
    const { a } = await go();
    const before = r.seen.length;
    for (const state of ["made-up", "", a.state + "x"]) {
      expect(await r.signIn.complete(link, CLIENT, { state, code:
        "CODE-123456", accountLabelData: "x", consents })).toMatchObject({
        ok: false, code: "invalid-input" });
    }
    expect(await r.signIn.complete(link, "other-client", { state:
      a.state, code: "CODE-123456", accountLabelData: "x", consents }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen.length).toBe(before);
  });
  it("exchanges the code with the verifier and Basic, links, once",
    async () => {
      const { go, forms, auths, r } = await build();
      const { a, finish } = await go();
      const out: any = await finish();
      expect(out.ok).toBe(true);
      const f = forms[0]!;
      expect(f.get("grant_type")).toBe("authorization_code");
      expect(f.get("code")).toBe("CODE-123456");
      expect(f.get("redirect_uri")).toBe(REDIRECT);
      const challenge = new URL(a.url).searchParams.get("code_challenge");
      expect(createHash("sha256").update(f.get("code_verifier")!)
        .digest("base64url")).toBe(challenge);
      expect(auths[0]).toBe("Basic " + Buffer.from(
        `${APP_ID}:${APP_SECRET}`).toString("base64"));
      expect(f.has("client_secret")).toBe(false);
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "x");
      expect(c.record).toMatchObject({ state: "linked",
        lapsesOn: "2026-12-07" });
      expect(JSON.stringify(c.record)).not.toMatch(/ACC-|REF-|s3cret/);
      expect(await finish()).toMatchObject({ ok: false,
        code: "invalid-input" });
    });
  it("a state lapses after ten minutes", async () => {
    const { go, r } = await build();
    const { finish } = await go();
    r.host.test.clock.advance(11 * 60_000);
    expect(await finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("X's words never carry the secret or the code", async () => {
    const { go } = await build(true, true);
    const { finish } = await go();
    const out: any = await finish();
    expect(out).toMatchObject({ ok: false, code: "platform-error" });
    expect(out.message).not.toContain(APP_SECRET);
    expect(out.message).toContain("[token]");
  });
});

describe("renewal", () => {
  it("is due near the end of two hours; renewing swaps the pair",
    async () => {
      const { go, r, forms, auths } = await build();
      await (await go()).finish();
      expect((await r.signIn.due(CLIENT, 30) as any).due).toBe(false);
      r.host.test.clock.advance(100 * 60_000);
      expect((await r.signIn.due(CLIENT, 30) as any).due).toBe(true);
      const link = r.host.capabilities.link;
      const a: any = await r.signIn.renew(link, CLIENT);
      expect(a.ok).toBe(true);
      const f = forms.at(-1)!;
      expect(f.get("grant_type")).toBe("refresh_token");
      expect(f.get("refresh_token")).toMatch(/^REF-1-/);
      expect(auths.at(-1)).toMatch(/^Basic /);
      expect((await r.signIn.due(CLIENT, 30) as any).due).toBe(false);
      await r.connector.accountState(CLIENT, "x");
      const me = r.seen.filter((x) => x.url.includes("2/users/me"));
      expect(me.at(-1)!.headers.authorization).toMatch(/^Bearer ACC-2-/);
    });
  // the two hours are the token's, not the grant's: an end date that
  // moved at each renewal raised a new "access ends" alarm every day
  it("a renewed link holds no end date for the grant", async () => {
    const { go, r } = await build();
    await (await go()).finish();
    r.host.test.clock.advance(100 * 60_000);
    await r.signIn.renew(r.host.capabilities.link, CLIENT);
    const c: any = await r.host.ports.store.get(CLIENT, "connection", "x");
    expect(c.record.state).toBe("linked");
    expect(c.record.lapsesOn).toBeUndefined();
  });
  it("calls at once share one exchange: the token is single-use",
    async () => {
      const { go, r, forms } = await build();
      await (await go()).finish();
      const link = r.host.capabilities.link;
      await Promise.all([r.signIn.renew(link, CLIENT),
        r.connector.refresh(link, CLIENT, "x")]);
      expect(forms.filter((f) => f.get("grant_type") === "refresh_token"))
        .toHaveLength(1);
    });
  it("only the linking service renews", async () => {
    const { go, r } = await build();
    await (await go()).finish();
    expect(await r.signIn.renew(r.host.capabilities.worker as never,
      CLIENT)).toMatchObject({ ok: false, code: "not-permitted" });
  });
});
