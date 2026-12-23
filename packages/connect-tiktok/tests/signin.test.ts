// The server's half of the sign-in: the address, the state, the
// exchange, the link, and renewal.
import { describe, expect, it } from "vitest";
import { at, CLIENT, consents, json, KEY, OPEN_ID, REDIRECT, SEAT, rig, SECRET,
  signedIn, tokens, user } from "./kit";

describe("sign-in address", () => {
  it("names the key, scopes, a state and the return address",
    async () => {
      const t = tokens();
      const r = await rig([t.h, user()]);
      const a: any = await r.signIn.address(CLIENT,
        { redirectUri: REDIRECT, seat: SEAT });
      expect(a.ok).toBe(true);
      const u = new URL(a.url);
      expect(u.origin + u.pathname).toBe(
        "https://www.tiktok.com/v2/auth/authorize/");
      expect(u.searchParams.get("client_key")).toBe(KEY);
      expect(u.searchParams.get("response_type")).toBe("code");
      expect(u.searchParams.get("redirect_uri")).toBe(REDIRECT);
      expect(u.searchParams.get("state")).toBe(a.state);
      expect(u.searchParams.get("scope")).toContain("video.publish");
      expect(a.url).not.toContain(SECRET);
    });
  it("with no application given it names what is missing", async () => {
    const r = await rig([], { app: false });
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: SEAT });
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
    expect(a.message).toContain("platform-app");
  });
  it("refuses a return address that is not https or has a query",
    async () => {
      const r = await rig([]);
      for (const u of ["http://x.example/cb", REDIRECT + "?id=1",
        REDIRECT + "#x"]) {
        expect(await r.signIn.address(CLIENT, { redirectUri: u, seat: SEAT }))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
    });
});

describe("sign-in return", () => {
  it("exchanges the code with the secret in the body, and links",
    async () => {
      const t = tokens();
      const r = await rig([t.h, user()]);
      const { out } = await signedIn(r);
      expect(out.ok).toBe(true);
      expect(out.missing).toEqual([]);
      expect(out.linkedTo).toMatchObject({ openId: OPEN_ID,
        handle: "demobakery" });
      const call = r.seen.find((x) => x.url.includes("/oauth/token/"))!;
      expect(call.url).not.toContain(SECRET);
      expect(call.url).not.toContain("CODE-123456");
      expect(t.log.forms[0]).toMatchObject({ client_secret: SECRET,
        grant_type: "authorization_code", redirect_uri: REDIRECT });
      expect(JSON.stringify(out)).not.toContain("act-");
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "tiktok");
      expect(c.record.state).toBe("linked");
      expect(JSON.stringify(c.record)).not.toContain("act-");
      expect(c.record.lapsesOn).toBe("2027-06-05");
    });
  it("names the scopes the client did not grant", async () => {
    const r = await rig([tokens({ scope: ["user.info.basic",
      "video.list"] }).h, user()]);
    const { out } = await signedIn(r);
    expect(out.missing).toEqual(["user.info.profile", "user.info.stats",
      "video.publish", "video.upload"]);
  });
  it("refuses a wrong state, and sends nothing", async () => {
    const r = await rig([tokens().h, user()]);
    await r.signIn.address(CLIENT, { redirectUri: REDIRECT, seat: SEAT });
    const before = r.seen.length;
    const out: any = await r.signIn.complete(r.host.capabilities.link,
      CLIENT, { state: "not-the-state", code: "CODE-123456", seat: SEAT,
        expectedHandle: "demobakery",
        accountLabelData: "Bakery", consents });
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen.length).toBe(before);
  });
  it("a state works once", async () => {
    const r = await rig([tokens().h, user()]);
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: SEAT });
    const go = () => r.signIn.complete(r.host.capabilities.link, CLIENT,
      { state: a.state, code: "CODE-123456", accountLabelData: "B",
        seat: SEAT, expectedHandle: "demobakery",
        consents });
    expect((await go() as any).ok).toBe(true);
    expect(await go()).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("a state lapses after ten minutes", async () => {
    const r = await rig([tokens().h, user()]);
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: SEAT });
    r.host.test.clock.advance(11 * 60_000);
    expect(await r.signIn.complete(r.host.capabilities.link, CLIENT,
      { state: a.state, code: "CODE-123456", accountLabelData: "B",
        seat: SEAT, expectedHandle: "demobakery",
        consents })).toMatchObject({ ok: false });
  });
  it("needs the linking capability", async () => {
    const r = await rig([]);
    expect(await r.signIn.complete({} as never, CLIENT, { state: "x",
      code: "c", accountLabelData: "B", consents,
      seat: SEAT, expectedHandle: "demobakery" }))
      .toMatchObject({ ok: false, code: "not-permitted" });
  });
  it("a refusal from TikTok never repeats the secret or the code",
    async () => {
      const r = await rig([at("POST", "/v2/oauth/token/", (_r, _u, f) =>
        json(400, { error: "invalid_request", error_description:
          `bad ${f.client_secret} ${f.code}` })), user()]);
      const { out } = await signedIn(r);
      expect(out).toMatchObject({ ok: false });
      expect(out.message).not.toContain(SECRET);
      expect(out.message).not.toContain("CODE-123456");
    });
  it("an error on the return address is not exchanged", async () => {
    const t = tokens();
    const r = await rig([t.h, user()]);
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: SEAT });
    const out: any = await r.signIn.complete(r.host.capabilities.link,
      CLIENT, { state: a.state, error: "access_denied", seat: SEAT,
        expectedHandle: "demobakery",
        accountLabelData: "B", consents });
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    expect(t.log.n).toBe(0);
  });
});

describe("renewal", () => {
  it("renews a due token before a call, and keeps the new refresh token",
    async () => {
      const t = tokens();
      const r = await rig([t.h, user()]);
      await signedIn(r);
      r.host.test.clock.advance(2 * 3_600_000 + 1000);
      const s: any = await r.connector.accountState(CLIENT, "tiktok");
      expect(s.ok).toBe(true);
      expect(t.log.forms[1]).toMatchObject({ grant_type: "refresh_token",
        client_secret: SECRET });
      expect(t.log.forms[1]!.refresh_token).toContain("rft-1-");
      r.host.test.clock.advance(2 * 3_600_000 + 1000);
      await r.connector.accountState(CLIENT, "tiktok");
      expect(t.log.forms[2]!.refresh_token).toContain("rft-2-");
    });
  it("two calls at once share one renewal", async () => {
    const t = tokens();
    const r = await rig([t.h, user()]);
    await signedIn(r);
    r.host.test.clock.advance(3 * 3_600_000);
    const [a, b]: any[] = await Promise.all([
      r.connector.accountState(CLIENT, "tiktok"),
      r.connector.accountState(CLIENT, "tiktok")]);
    expect(a.ok && b.ok).toBe(true);
    expect(t.log.forms.filter((f) => f.grant_type === "refresh_token")
      .length).toBe(1);
  });
  it("a lapsed refresh token says the client must sign in again",
    async () => {
      const r = await rig([tokens().h, user()]);
      await signedIn(r);
      r.host.test.clock.advance(181 * 86_400_000);
      expect(await r.connector.accountState(CLIENT, "tiktok"))
        .toMatchObject({ ok: false, code: "token-lapsed" });
    });
  it("says when the refresh token is due to lapse", async () => {
    const r = await rig([tokens().h, user()]);
    await signedIn(r);
    expect(await r.signIn.due(CLIENT, 30)).toMatchObject({ ok: true,
      due: false });
    r.host.test.clock.advance(160 * 86_400_000);
    expect(await r.signIn.due(CLIENT, 30)).toMatchObject({ due: true });
  });
});
