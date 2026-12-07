// The server's half of the sign-in: the address, the state, the
// exchange, the link, and what a wrong state does.
import { describe, expect, it } from "vitest";
import {
  ACCESS, APP_ID, APP_SECRET, at, CLIENT, CODE, consents, healthy, json,
  REFRESH, rig,
} from "./kit";

const REDIRECT = "https://app.example.com/connect/google";

async function go(handlers = healthy()) {
  const r = rig(handlers);
  await r.ready;
  const a: any = await r.signIn.address(CLIENT, { redirectUri: REDIRECT });
  const finish = (extra: object = {}) => r.signIn.complete(
    r.host.capabilities.link, CLIENT, { state: a.state, code: CODE,
      accountLabelData: "Bakery", consents, ...extra } as never);
  return { r, a, finish };
}
const tokenCalls = (r: Awaited<ReturnType<typeof go>>["r"]) =>
  r.seen.filter((x) => x.url.includes("oauth2.googleapis.com"));

describe("sign-in address", () => {
  it("asks for offline access, the one scope, a state and the return",
    async () => {
      const { a } = await go();
      expect(a.ok).toBe(true);
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe(
        "https://accounts.google.com/o/oauth2/v2/auth");
      expect(u.searchParams.get("client_id")).toBe(APP_ID);
      expect(u.searchParams.get("redirect_uri")).toBe(REDIRECT);
      expect(u.searchParams.get("response_type")).toBe("code");
      expect(u.searchParams.get("access_type")).toBe("offline");
      expect(u.searchParams.get("scope")).toBe(
        "https://www.googleapis.com/auth/business.manage");
      expect(u.searchParams.get("state")).toBe(a.state);
      expect(a.url).not.toContain(APP_SECRET);
    });
  it("with no OAuth client given it names what is missing", async () => {
    const r = rig(healthy(), { app: undefined as never });
    const a: any = await r.signIn.address(CLIENT, { redirectUri: REDIRECT });
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
    expect(a.message).toContain("platform-app");
  });
  it("refuses a return address that is not https", async () => {
    const { r } = await go();
    expect(await r.signIn.address(CLIENT, { redirectUri:
      "http://x.example/cb" })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});

describe("sign-in return", () => {
  it("refuses a wrong state before any request is made", async () => {
    const { r, finish } = await go();
    const out: any = await finish({ state: "not-the-state" });
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    expect(tokenCalls(r)).toHaveLength(0);
    expect(r.seen).toHaveLength(0);
  });
  it("refuses a state used once, and one that has lapsed", async () => {
    const { r, finish } = await go();
    const first: any = await finish();
    expect(first.ok).toBe(true);
    const n = r.seen.length;
    expect(await finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(r.seen).toHaveLength(n);
    const b = await go();
    b.r.host.test.clock.advance(11 * 60_000);
    expect(await b.finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(tokenCalls(b.r)).toHaveLength(0);
  });
  it("a state of another client is no state", async () => {
    const { r, a } = await go();
    const out: any = await r.signIn.complete(r.host.capabilities.link,
      "other-client", { state: a.state, code: CODE, accountLabelData: "x",
        consents } as never);
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("exchanges the code, links, and keeps secrets out of messages",
    async () => {
      const { r, finish } = await go();
      const out: any = await finish();
      expect(out).toMatchObject({ ok: true, linkedTo: {
        location: "222" } });
      const t = tokenCalls(r)[0]!;
      const form = new URLSearchParams(new TextDecoder().decode(t.body));
      expect(form.get("grant_type")).toBe("authorization_code");
      expect(form.get("code")).toBe(CODE);
      expect(form.get("client_secret")).toBe(APP_SECRET);
      const all = JSON.stringify(out) + r.ledger.puts.join("");
      for (const s of [REFRESH, ACCESS, APP_SECRET, CODE]) {
        expect(all).not.toContain(s);
      }
    });
  it("a refusal from Google comes back in its words, scrubbed",
    async () => {
      const { r, finish } = await go([at("POST", "oauth2.googleapis.com",
        "token", (_u, _r, f) => json(400, { error: "invalid_grant",
          error_description: `bad code ${f.get("code")} secret `
            + `${f.get("client_secret")}` })), ...healthy()]);
      const out: any = await finish();
      expect(out).toMatchObject({ ok: false, code: "token-lapsed" });
      expect(out.message).toContain("Google said");
      expect(out.message).not.toContain(CODE);
      expect(out.message).not.toContain(APP_SECRET);
      expect(r.seen.length).toBe(1);
    });
  it("with no refresh token it says how to get one", async () => {
    const { finish } = await go([at("POST", "oauth2.googleapis.com",
      "token", () => json(200, { access_token: ACCESS, expires_in: 3600,
        scope: "x" })), ...healthy()]);
    const out: any = await finish();
    expect(out).toMatchObject({ ok: false, code: "platform-error" });
    expect(out.message).toContain("refresh token");
  });
  it("notes a time-limited grant and reports it as due", async () => {
    const { r, finish } = await go([at("POST", "oauth2.googleapis.com",
      "token", (_u, _r, f) => json(200, { access_token: ACCESS,
        expires_in: 3600, scope: "https://www.googleapis.com/auth/"
          + "business.manage", ...(f.get("grant_type") === "authorization_code"
          ? { refresh_token: REFRESH, refresh_token_expires_in: 7 * 86400 }
          : {}) })), ...healthy()]);
    const out: any = await finish();
    expect(out.lapsesOn).toBe("2026-12-14");
    const due: any = await r.signIn.due(CLIENT, 10);
    expect(due).toMatchObject({ ok: true, due: true });
    const far: any = await r.signIn.due(CLIENT, 3);
    expect(far.due).toBe(false);
  });
  it("a grant with no noted end is not due", async () => {
    const { r, finish } = await go();
    await finish();
    expect(await r.signIn.due(CLIENT, 3650)).toMatchObject({ ok: true,
      due: false });
  });
  it("needs the linking capability", async () => {
    const { r, a } = await go();
    const out: any = await r.signIn.complete(r.host.capabilities.worker as
      never, CLIENT, { state: a.state, code: CODE, accountLabelData: "x",
      consents } as never);
    expect(out).toMatchObject({ ok: false, code: "not-permitted" });
  });
});
