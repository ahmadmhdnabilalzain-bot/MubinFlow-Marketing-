// TikTok's limits are read from its answers and respected, and no
// secret appears in any message.
import { describe, expect, it } from "vitest";
import { at, CLIENT, fail, files, json, ok, passing, rig, signedIn, tokens,
  user, SECRET } from "./kit";
import { mkPost } from "./pkit";

const span = { platform: "tiktok" as const, from: "2026-12-01",
  to: "2026-12-01" };

describe("rate limits", () => {
  it("a 429 says when to come back, and is not retried", async () => {
    let calls = 0;
    const r = await rig([tokens().h, user(), at("POST", "/v2/video/list/",
      () => { calls += 1; return fail(429, "rate_limit_exceeded",
        "too fast"); })]);
    await signedIn(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(a.message).toContain("2026-12-07T09:01:00.000Z");
    expect(a.message).toContain("rate_limit_exceeded");
    const n = r.seen.length;
    const b: any = await r.connector.readResults(CLIENT, span);
    expect(b).toMatchObject({ ok: false, code: "rate-limited" });
    expect(calls).toBe(1);
    expect(r.seen.length).toBe(n + 1); // user info only, no second list
  });
  it("calls resume once the minute has passed", async () => {
    let limited = true;
    const r = await rig([tokens().h, user(), at("POST", "/v2/video/list/",
      () => limited ? fail(429, "rate_limit_exceeded") : ok({
        videos: [], has_more: false }))]);
    await signedIn(r);
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(false);
    r.host.test.clock.advance(61_000);
    limited = false;
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(true);
  });
  it("a Retry-After given by TikTok is honoured", async () => {
    const r = await rig([tokens().h, user(), at("POST", "/v2/video/list/",
      () => json(429, { error: { code: "rate_limit_exceeded",
        message: "x" } }, { "retry-after": "180" }))]);
    await signedIn(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.message).toContain("2026-12-07T09:03:00.000Z");
  });
  it("a limit on one endpoint does not hold the others", async () => {
    const r = await rig([tokens().h, user(), at("POST", "/v2/video/list/",
      () => fail(429, "rate_limit_exceeded"))]);
    await signedIn(r);
    await r.connector.readResults(CLIENT, span);
    expect((await r.connector.accountState(CLIENT, "tiktok")).ok)
      .toBe(true);
  });
  it("a post is held back by a limit on its start, and may repeat",
    async () => {
      let limited = true;
      const r = await rig([tokens().h, user(), at("POST",
        "/v2/post/publish/content/init/", () => limited
          ? fail(429, "rate_limit_exceeded") : ok({ publish_id: "p1" })),
      at("POST", "/v2/post/publish/status/fetch/", () => ok({
        status: "PUBLISH_COMPLETE", publicaly_available_post_id: [] }))],
      { extra: () => ({ files: files(new Map([["a.jpg",
        new Uint8Array(3)]])), check: passing }) });
      await signedIn(r);
      const post: any = mkPost("image", ["a.jpg"], "x");
      post.platformFields.other.mode = "inbox";
      const w = r.host.capabilities.worker;
      const go = () => r.connector.publish(w, CLIENT, { idempotencyKey:
        "key-000000000009", post } as never) as Promise<any>;
      expect(await go()).toMatchObject({ ok: false,
        code: "rate-limited" });
      r.host.test.clock.advance(61_000);
      limited = false;
      expect(await go()).toMatchObject({ ok: true });
    });
});

describe("secrets", () => {
  it("no message carries a token, the secret or an upload token",
    async () => {
      const t = tokens();
      const r = await rig([t.h, user(), at("POST", "/v2/video/list/",
        (req) => fail(401, "access_token_invalid", "bad "
          + (req.headers.authorization ?? "")))]);
      const { out } = await signedIn(r);
      const token = r.seen.find((x) => x.headers.authorization)!
        .headers.authorization!.replace("Bearer ", "");
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
      for (const text of [JSON.stringify(out), JSON.stringify(a)]) {
        expect(text).not.toContain(token);
        expect(text).not.toContain(SECRET);
      }
      for (const q of r.seen) expect(q.url).not.toContain(token);
    });
  it("the token goes in the header and nowhere else", async () => {
    const r = await rig([tokens().h, user()]);
    await signedIn(r);
    const used = r.seen.filter((x) => x.headers.authorization);
    expect(used.length).toBeGreaterThan(0);
    for (const x of used) {
      expect(x.headers.authorization).toMatch(/^Bearer act-/);
      expect(x.url).not.toMatch(/token|key|secret/i);
    }
  });
  it("refresh checks the link again and keeps it", async () => {
    const r = await rig([tokens().h, user()]);
    await signedIn(r);
    expect((await r.connector.refresh(r.host.capabilities.link, CLIENT,
      "tiktok") as any).ok).toBe(true);
  });
});
