// Sign-in, linking, renewal of a short-lived token, unlinking, and
// that no token appears in any message or record.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import {
  CLIENT, PROFILE, at, consents, json, link, me, rig, text,
} from "./kit";

const APP_ID = "app-id-4242", APP_SECRET = "s3cret-" + Math.random();
const REDIRECT = "https://app.example.com/connect/snapchat";

async function build(echo = false, expiresIn = 3600) {
  const calls: { url: URL; form: URLSearchParams }[] = [];
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  let n = 0;
  const r = rig([me, at("POST", "/login/oauth2/access_token", (u, q) => {
    const form = new URLSearchParams(text(q));
    calls.push({ url: u, form });
    n += 1;
    if (echo) return json(400, { error: "invalid_grant",
      error_description: `bad ${form.get("client_secret")} `
        + `${form.get("code") ?? form.get("refresh_token")}` });
    return json(200, { access_token: `ACC-${n}-${"x".repeat(12)}`,
      refresh_token: `REF-${n}-${"y".repeat(12)}`, token_type: "Bearer",
      expires_in: expiresIn });
  })], () => ({ app }));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal(APP_ID);
  app.secretRef = await seal(APP_SECRET);
  const cap = r.host.capabilities.link;
  const go = async () => {
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT });
    return { a, finish: (extra: object = {}) => r.signIn.complete(cap,
      CLIENT, { state: a.state, code: "CODE-123456",
        accountLabelData: "Bakery", consents, ...extra }) };
  };
  return { r, calls, go };
}

describe("sign-in", () => {
  it("the address names the scope, a state and the return address",
    async () => {
      const { go } = await build();
      const { a } = await go();
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe(
        "https://accounts.snapchat.com/login/oauth2/authorize");
      expect(u.searchParams.get("scope")).toBe("snapchat-profile-api");
      expect(u.searchParams.get("response_type")).toBe("code");
      expect(u.searchParams.get("client_id")).toBe(APP_ID);
      expect(u.searchParams.get("state")).toBe(a.state);
      expect(a.url).not.toContain(APP_SECRET);
    });
  it("a wrong state is refused and nothing is exchanged", async () => {
    const { r, calls, go } = await build();
    await go();
    const out: any = await r.signIn.complete(
      r.host.capabilities.link, CLIENT, { state: "not-the-state",
        code: "CODE-123456", accountLabelData: "Bakery", consents });
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    expect(calls).toHaveLength(0);
  });
  it("a state works once; a lapsed one does not work", async () => {
    const { r, go } = await build();
    const one = await go();
    expect(((await one.finish()) as { ok: boolean }).ok).toBe(true);
    expect(await one.finish()).toMatchObject({ ok: false });
    const two = await go();
    r.host.test.clock.advance(11 * 60_000);
    expect(await two.finish()).toMatchObject({ ok: false });
  });
  it("exchanges the code with the secret in the body, never the "
    + "address, then links the profile", async () => {
    const { r, calls, go } = await build();
    const { finish } = await go();
    const out: any = await finish();
    expect(out).toMatchObject({ ok: true, connection: { state: "linked",
      platform: "snapchat" } });
    expect(out.linkedTo.profile).toBe(PROFILE);
    const c = calls[0]!;
    expect(c.url.search).toBe("");
    expect(c.form.get("client_secret")).toBe(APP_SECRET);
    expect(c.form.get("grant_type")).toBe("authorization_code");
    expect(c.form.get("redirect_uri")).toBe(REDIRECT);
    expect(r.seen.every((q) => !q.url.includes(APP_SECRET))).toBe(true);
    const mine = r.seen.find((q) => q.url.endsWith("my_profile"))!;
    expect(mine.headers.authorization).toBe("Bearer ACC-1-xxxxxxxxxxxx");
  });
  it("with no app given it names what is missing", async () => {
    const r = rig();
    expect(await r.signIn.address(CLIENT, { redirectUri: REDIRECT }))
      .toMatchObject({ ok: false, code: "not-linked" });
  });
  it("Snapchat's words never carry the secret, the code or a token",
    async () => {
      const { go } = await build(true);
      const { finish } = await go();
      const out: any = await finish();
      expect(out.ok).toBe(false);
      expect(out.message).toContain("Snapchat said");
      expect(out.message).not.toContain(APP_SECRET);
      expect(out.message).not.toContain("CODE-123456");
    });
});

describe("linking", () => {
  it("links a token, seals it, and keeps only the reference", async () => {
    const r = rig();
    const out = await link(r, { refreshToken: r.refresh });
    expect(out).toMatchObject({ ok: true, connection: {
      state: "linked", accountLabelData: "Bakery - @demobakery" } });
    const s = JSON.stringify(out.connection);
    expect(s).not.toContain(r.token);
    expect(s).not.toContain(r.refresh);
  });
  it("refuses a token that belongs to another handle", async () => {
    const r = rig();
    expect(await link(r, { expectedHandle: "@someoneelse" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("only the linking service links, refreshes and unlinks",
    async () => {
      const r = rig();
      for (const f of [r.connector.link, r.connector.refresh,
        r.connector.unlink]) {
        expect(await (f as any)({}, CLIENT, {})).toMatchObject({
          ok: false, code: "not-permitted" });
      }
    });
  it("unlink forgets the sealed value and revokes the link", async () => {
    const r = rig();
    await link(r);
    const out: any = await r.connector.unlink(
      r.host.capabilities.link, CLIENT, "snapchat");
    expect(out.connection.state).toBe("revoked");
    expect(await r.connector.accountState(CLIENT, "snapchat"))
      .toMatchObject({ ok: false, code: "not-linked" });
  });
  it("capabilities say what is offered and what is not, with the page "
    + "and the day", async () => {
    const r = rig();
    const c: any = await r.connector.capabilities(CLIENT, "snapchat");
    const by = (op: string, kind?: string) => c.capabilities.find(
      (x: any) => x.operation === op && x.contentKind === kind);
    expect(by("publish", "short-video")).toMatchObject({ offered: true,
      source: { date: "2026-12-07" } });
    expect(by("publish", "short-video").source.page).toContain(
      "developers.snap.com");
    expect(by("reply")).toMatchObject({ offered: false });
    expect(by("moderate")).toMatchObject({ offered: false });
  });
});

describe("a token that lives an hour", () => {
  it("is renewed before it lapses, and the new one is the one sent",
    async () => {
      const { r, calls } = await build(false, 3600);
      await link(r, { refreshToken: r.refresh, expiresIn: 30 });
      const old = r.seen.length;
      const out: any = await r.connector.accountState(CLIENT, "snapchat");
      expect(out.ok).toBe(true);
      expect(calls).toHaveLength(1);
      expect(calls[0]!.form.get("grant_type")).toBe("refresh_token");
      expect(calls[0]!.form.get("refresh_token")).toBe(r.refresh);
      const used = r.seen.slice(old).find((q) =>
        q.url.endsWith("my_profile"))!;
      expect(used.headers.authorization).toBe("Bearer ACC-1-xxxxxxxxxxxx");
      await r.connector.accountState(CLIENT, "snapchat");
      expect(calls).toHaveLength(1);
    });
  it("with no refresh token a lapsed one is token-lapsed", async () => {
    const r = rig();
    await link(r, { expiresIn: 30 });
    expect(await r.connector.accountState(CLIENT, "snapchat"))
      .toMatchObject({ ok: false, code: "token-lapsed" });
  });
  it("a 401 is token-lapsed and says so in Snapchat's words", async () => {
    const r = rig([me]);
    await link(r);
    const h = rig([at("GET", "/v1/public_profiles/my_profile", () =>
      json(401, { error_code: "E1", display_message: "expired" }))]);
    const out: any = await link(h);
    expect(out).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(out.message).toContain("Snapchat said");
  });
  it("tokens never appear in an error message", async () => {
    const r = rig();
    const h = rig([at("GET", "/v1/public_profiles/my_profile", (_u, q) =>
      json(403, { error_code: "AUTHORIZATION_PERMISSION_DENIED",
        display_message: q.headers.authorization }))]);
    const out: any = await link(h);
    expect(out.ok).toBe(false);
    expect(out.message).not.toContain(h.token);
    expect(out.message).toContain("[secret]");
    expect(r.token).not.toBe(h.token);
  });
});
