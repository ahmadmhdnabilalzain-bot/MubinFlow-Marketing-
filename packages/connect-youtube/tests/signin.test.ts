// The server's half of the sign-in: the address, the state, the
// exchange, the link, and the renewal of an access token.
import { describe, expect, it } from "vitest";
import {
  ALL, APP_ID, APP_SECRET, at, channels, CHANNEL, CLIENT, consents,
  json, rig,
} from "./kit";

const REDIRECT = "https://app.example.com/connect/youtube";
const CODE = "4/CODE-" + Math.random();

async function build(secs = 3599, echo = false) {
  const calls: { body: string; url: URL }[] = [];
  const mode = { fail: false };
  let n = 0;
  const r = await rig([channels(), at("POST", "oauth2.googleapis.com",
    "/token", (u, q) => {
      const body = new TextDecoder().decode(q.body);
      calls.push({ body, url: u });
      n += 1;
      const grant = new URLSearchParams(body).get("grant_type");
      if (mode.fail && grant === "refresh_token") return json(400,
        { error: "invalid_grant", error_description: "Token revoked" });
      if (echo) return json(400, { error: "invalid_grant",
        error_description: `bad ${APP_SECRET} ${CODE}` });
      const f = new URLSearchParams(body);
      return json(200, { access_token: `ya29.NEW-${n}-${"x".repeat(12)}`,
        expires_in: secs, token_type: "Bearer", scope: ALL.join(" "),
        ...(f.get("grant_type") === "authorization_code"
          ? { refresh_token: `1//REFRESH-${"y".repeat(16)}` } : {}) });
    })]);
  const link = r.host.capabilities.link;
  const go = async () => {
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT });
    return { a, finish: (extra: object = {}) => r.signIn.complete(link,
      CLIENT, { state: a.state, code: CODE, accountLabelData: "Bakery",
        consents, ...extra }) };
  };
  return { r, calls, go, link, mode };
}

describe("sign-in address", () => {
  it("names the scopes, offline access, a state and the return",
    async () => {
      const { go } = await build();
      const { a } = await go();
      expect(a.ok).toBe(true);
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe(
        "https://accounts.google.com/o/oauth2/v2/auth");
      expect(u.searchParams.get("client_id")).toBe(APP_ID);
      expect(u.searchParams.get("redirect_uri")).toBe(REDIRECT);
      expect(u.searchParams.get("state")).toBe(a.state);
      expect(u.searchParams.get("access_type")).toBe("offline");
      expect(u.searchParams.get("response_type")).toBe("code");
      expect(u.searchParams.get("scope")!.split(" ")).toEqual(ALL);
      expect(a.url).not.toContain(APP_SECRET);
    });
  it("refuses a return address that is not https", async () => {
    const { r } = await build();
    expect(await r.signIn.address(CLIENT, { redirectUri:
      "http://x.example/cb" })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("names the missing application when none is given", async () => {
    const { r } = await build();
    const bare = (await import("../src")).createYoutubeConnector({
      store: r.host.ports.store, secrets: r.host.ports.secrets,
      adapter: r.host.capabilities.adapter, clock: r.host.ports.clock });
    const a: any = await bare.signIn.address(CLIENT,
      { redirectUri: REDIRECT });
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
    expect(a.message).toContain("platform-app");
  });
});

describe("sign-in return", () => {
  it("a wrong state is refused and nothing is sent", async () => {
    const { r, calls, link } = await build();
    const a = await r.signIn.complete(link, CLIENT, { state: "nope",
      code: CODE, accountLabelData: "Bakery", consents });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(calls).toHaveLength(0);
    expect(r.seen).toHaveLength(0);
  });
  it("exchanges the code (secret in the body), links, keeps both tokens",
    async () => {
      const { go, calls, r } = await build();
      const { finish } = await go();
      const a: any = await finish();
      expect(a).toMatchObject({ ok: true, missing: [],
        scopeKnown: true });
      const f = new URLSearchParams(calls[0]!.body);
      expect(f.get("grant_type")).toBe("authorization_code");
      expect(f.get("client_secret")).toBe(APP_SECRET);
      expect(f.get("code")).toBe(CODE);
      expect(calls[0]!.url.search).toBe("");
      const rec: any = await r.host.ports.store.get(CLIENT,
        "connection", "youtube");
      expect(JSON.stringify(rec.record)).not.toContain("ya29");
      expect(JSON.stringify(rec.record)).not.toContain(APP_SECRET);
    });
  it("the state works once", async () => {
    const { go } = await build();
    const { finish } = await go();
    expect((await finish() as any).ok).toBe(true);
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
  it("a wrong application of ours is not a lapsed grant", async () => {
    const r = await rig([channels(), at("POST", "oauth2.googleapis.com",
      "/token", () => json(401, { error: "invalid_client" }))]);
    const a: any = await r.signIn.address(CLIENT, { redirectUri: REDIRECT });
    expect(await r.signIn.complete(r.host.capabilities.link, CLIENT,
      { state: a.state, code: CODE, accountLabelData: "Bakery", consents }))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
  it("Google's words never carry the secret or the code", async () => {
    const { go } = await build(3599, true);
    const { finish } = await go();
    const a: any = await finish();
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).not.toContain(APP_SECRET);
    expect(a.message).not.toContain(CODE);
    expect(a.message).toContain("invalid_grant");
  });
  it("renews the access token when it is about to end", async () => {
    const { go, calls, r } = await build(3600);
    const { finish } = await go();
    await finish();
    r.host.test.clock.advance(3550_000);
    const before = r.seen.length;
    const a: any = await r.connector.accountState(CLIENT, "youtube");
    expect(a.ok).toBe(true);
    expect(calls).toHaveLength(2);
    const f = new URLSearchParams(calls[1]!.body);
    expect(f.get("grant_type")).toBe("refresh_token");
    const sent = r.seen.slice(before).find((x) =>
      x.url.includes("/channels"))!;
    expect(sent.headers.authorization).toContain("NEW-2");
    expect(CHANNEL).toBeTruthy();
  });
  it("a refresh token Google refuses marks the link lapsed", async () => {
    const { go, r, mode } = await build(60);
    const { finish } = await go();
    await finish();
    r.host.test.clock.advance(120_000);
    mode.fail = true;
    const a: any = await r.connector.accountState(CLIENT, "youtube");
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    const c: any = await r.host.ports.store.get(CLIENT, "connection",
      "youtube");
    expect(c.record.state).toBe("lapsed");
    const n = r.seen.length;
    expect(await r.connector.accountState(CLIENT, "youtube"))
      .toMatchObject({ ok: false, code: "token-lapsed" });
    expect(r.seen.length).toBe(n);
  });
  it("due is false with no lapse date noted", async () => {
    const { go, r } = await build();
    const { finish } = await go();
    await finish();
    expect(await r.signIn.due(CLIENT, 7)).toMatchObject({ ok: true,
      due: false });
  });
});
