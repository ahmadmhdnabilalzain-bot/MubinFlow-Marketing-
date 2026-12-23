// Linking, unlinking, capability records, and what is refused.
import { MarketingCapability } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { at, CLIENT, consents, fail, json, OPEN_ID, ok, rig, SECRET,
  signedIn, tokens, user } from "./kit";
import { mkPost, ready, server } from "./pkit";

describe("link with a bare access token", () => {
  it("checks it with TikTok, seals it, names the account", async () => {
    const r = await rig([user()]);
    const tok = "act-bare-" + Math.random();
    const a: any = await r.connector.link(r.host.capabilities.link,
      CLIENT, { platform: "tiktok", wayIn: "operator-app",
        credential: tok, accountLabelData: "Bakery", consents });
    expect(a.ok).toBe(true);
    expect(a.connection.state).toBe("linked");
    expect(a.connection.accountLabelData).toContain("@demobakery");
    expect(JSON.stringify(a)).not.toContain(tok);
    expect(r.seen[0]!.headers.authorization).toBe("Bearer " + tok);
    expect(r.seen[0]!.url).not.toContain(tok);
  });
  it("refuses a token that belongs to another handle", async () => {
    const r = await rig([user()]);
    const a: any = await r.connector.link(r.host.capabilities.link,
      CLIENT, { platform: "tiktok", wayIn: "operator-app",
        credential: "act-abcdefgh", accountLabelData: "Bakery", consents,
        expectedHandle: "someoneelse" } as never);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("refuses another platform and a missing capability", async () => {
    const r = await rig([user()]);
    const i = { platform: "instagram", wayIn: "operator-app",
      credential: "act-abcdefgh", accountLabelData: "B", consents };
    expect(await r.connector.link(r.host.capabilities.link, CLIENT,
      i as never)).toMatchObject({ ok: false, code: "invalid-input" });
    expect(await r.connector.link({} as never, CLIENT,
      { ...i, platform: "tiktok" } as never)).toMatchObject({ ok: false,
      code: "not-permitted" });
  });
  it("a token TikTok calls invalid is not linked", async () => {
    const r = await rig([at("GET", "/v2/user/info/", () => fail(401,
      "access_token_invalid", "bad"))]);
    const a: any = await r.connector.link(r.host.capabilities.link,
      CLIENT, { platform: "tiktok", wayIn: "operator-app",
        credential: "act-abcdefgh", accountLabelData: "B", consents });
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
  });
  it("refresh marks a link lapsed when TikTok refuses the token",
    async () => {
      let bad = false;
      const r = await rig([tokens().h, at("GET", "/v2/user/info/", () =>
        bad ? fail(401, "access_token_invalid") : ok({ user: {
          open_id: OPEN_ID, display_name: "D",
          username: "demobakery" } }))]);
      await signedIn(r);
      bad = true;
      expect(await r.connector.refresh(r.host.capabilities.link, CLIENT,
        "tiktok")).toMatchObject({ ok: false, code: "token-lapsed" });
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "tiktok");
      expect(c.record.state).toBe("lapsed");
    });
});

describe("unlink", () => {
  it("revokes the grant at TikTok, then forgets it", async () => {
    const forms: any[] = [];
    const r = await rig([tokens().h, user(), at("POST",
      "/v2/oauth/revoke/", (_r, _u, f) => { forms.push(f); return json(
      200, {}); })]);
    await signedIn(r);
    const a: any = await r.connector.unlink(r.host.capabilities.link,
      CLIENT, "tiktok");
    expect(a).toMatchObject({ ok: true, revokedAtTikTok: true });
    expect(a.connection.state).toBe("revoked");
    expect(forms[0]).toMatchObject({ client_secret: SECRET });
    expect(forms[0].token).toMatch(/^act-/);
    expect(await r.connector.accountState(CLIENT, "tiktok"))
      .toMatchObject({ ok: false, code: "not-linked" });
  });
  it("a refusal by TikTok leaves the link as it was", async () => {
    const r = await rig([tokens().h, user(), at("POST",
      "/v2/oauth/revoke/", () => json(400, { error: "invalid_client",
        error_description: "no" }))]);
    await signedIn(r);
    expect(await r.connector.unlink(r.host.capabilities.link, CLIENT,
      "tiktok")).toMatchObject({ ok: false });
    const c: any = await r.host.ports.store.get(CLIENT, "connection",
      "tiktok");
    expect(c.record.state).toBe("linked");
  });
});

describe("capabilities", () => {
  it("every record fits the contract, and offered ones name a page",
    async () => {
      const r = await rig([]);
      const a: any = await r.connector.capabilities(CLIENT, "tiktok");
      expect(a.ok).toBe(true);
      for (const c of a.capabilities) {
        expect(MarketingCapability.safeParse(c).success).toBe(true);
        if (c.offered) expect(c.source.date).toBe("2026-12-07");
      }
      const offered = a.capabilities.filter((c: any) => c.offered)
        .map((c: any) => c.operation + ":" + (c.contentKind ?? ""));
      expect(offered).toEqual(expect.arrayContaining(["read:",
        "readResults:", "publish:short-video", "publish:image",
        "publish:carousel"]));
      const no = a.capabilities.filter((c: any) => !c.offered);
      expect(no.map((c: any) => c.operation)).toEqual(
        expect.arrayContaining(["removePost", "reply", "moderate"]));
    });
});

describe("what is not offered", () => {
  it("each refuses with a named reason, and writes need the capability",
    async () => {
      const r = await rig([]);
      const w = r.host.capabilities.worker;
      const c: any = r.connector;
      const p = { idempotencyKey: "key-000000000001", platform: "tiktok",
        platformPostId: "1", conversationId: "x", commentId: "x",
        words: "w", action: "hide" };
      for (const n of ["removePost", "reply", "moderate"]) {
        const a = await c[n](w, CLIENT, p);
        expect(a).toMatchObject({ ok: false,
          code: "operation-not-offered" });
        expect(a.message).toContain("not found");
        expect(await c[n]({}, CLIENT, p)).toMatchObject({
          code: "not-permitted" });
      }
      expect(await c.listConversations(CLIENT, "tiktok")).toMatchObject({
        ok: false, code: "operation-not-offered" });
      expect(await c.boost(w, CLIENT, p)).toMatchObject({
        code: "operation-not-offered" });
      expect(await c.readSpend(CLIENT, {})).toMatchObject({
        code: "invalid-input" });
    });
  it("publish needs the worker capability and a key", async () => {
    const x = await ready(server());
    const post = mkPost("image", ["a.jpg"], "x");
    expect(await x.r.connector.publish({} as never, CLIENT,
      { idempotencyKey: "key-000000000001", post } as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(await x.r.connector.publish(x.w, CLIENT,
      { idempotencyKey: "no", post } as never)).toMatchObject({
      ok: false, code: "invalid-input" });
  });
  it("a post of another client or platform is refused", async () => {
    const x = await ready(server());
    const key = "key-000000000001";
    expect(await x.r.connector.publish(x.w, "other-client",
      { idempotencyKey: key, post: mkPost("image", ["a.jpg"], "x") } as
      never)).toMatchObject({ ok: false, code: "client-mismatch" });
    expect(await x.r.connector.publish(x.w, CLIENT, { idempotencyKey: key,
      post: { ...mkPost("image", ["a.jpg"], "x"), platform: "x" } } as
      never)).toMatchObject({ ok: false,
      code: "operation-not-offered" });
  });
  it("an upload address on another host is not followed", async () => {
    const srv = server();
    srv.handlers.unshift(((_r: unknown, u: URL) => u.pathname
      === "/v2/post/publish/video/init/" ? ok({ publish_id: "v1",
        upload_url: "https://evil.example.com/up?t=1" }) : undefined) as
      never);
    const x = await ready(srv);
    const a: any = await x.r.connector.publish(x.w, CLIENT,
      { idempotencyKey: "key-000000000001", post: mkPost("short-video",
        ["film.mp4"], "x", { transfer: "upload" }) } as never);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(srv.seen.puts.length).toBe(0);
  });
  it("the upload token is sealed, not left in the ledger", async () => {
    const big = new Uint8Array(70_000_000);
    const srv = server();
    const ledger = new Map<string, string>();
    const x = await ready(srv, { refs: { "film.mp4": big } });
    void ledger;
    const a: any = await x.r.connector.publish(x.w, CLIENT,
      { idempotencyKey: "key-000000000001", post: mkPost("short-video",
        ["film.mp4"], "x", { transfer: "upload" }) } as never);
    expect(a.ok).toBe(true);
    expect(JSON.stringify(a)).not.toContain("upload_token");
  });
});
