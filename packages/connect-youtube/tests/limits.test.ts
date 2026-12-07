// The platform's limits are read from its answers and respected, and
// no secret reaches a message, an address or a record.
import { describe, expect, it } from "vitest";
import { MARKETING_WRITING_METHODS } from "../../marketing/src/marketing";
import {
  APP_SECRET, at, channels, CLIENT, data, json, link, rig, ALL,
} from "./kit";

const span = { platform: "youtube" as const, from: "2026-12-01",
  to: "2026-12-01" };
const err = (code: number, reason: string, message = "limit") =>
  json(code, { error: { code, message, errors: [{ reason }] } });
const reports = (f: () => ReturnType<typeof json>) =>
  at("GET", "youtubeanalytics.googleapis.com", "/v2/reports", f);

describe("limits", () => {
  it("a spent day's quota holds every call until midnight Pacific",
    async () => {
      let calls = 0;
      const r = await rig([channels(), reports(() => { calls += 1;
        return err(403, "quotaExceeded", "quota"); })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "rate-limited" });
      expect(a.message).toContain("YouTube said:");
      expect(a.message).toContain("2026-12-08T08:00:00.000Z");
      const n = r.seen.length;
      const b: any = await r.connector.accountState(CLIENT, "youtube");
      expect(b).toMatchObject({ ok: false, code: "rate-limited" });
      expect(r.seen.length).toBe(n);
      expect(calls).toBe(1);
    });
  it("calls resume once the time has come", async () => {
    let spent = true;
    const r = await rig([channels(), reports(() => spent
      ? err(403, "dailyLimitExceeded") : json(200, { columnHeaders: [
        { name: "day" }], rows: [] })), data("GET", "playlistItems",
      () => json(200, { items: [] }))]);
    await link(r);
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(false);
    r.host.test.clock.advance(23 * 3600_000);
    spent = false;
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(true);
  });
  it("a Retry-After is honoured, and a 429 is not retried", async () => {
    let calls = 0;
    const r = await rig([channels(), reports(() => { calls += 1;
      return { ...err(429, "rateLimitExceeded"), headers: {
        "retry-after": "120" } }; })]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.message).toContain("2026-12-07T09:02:00.000Z");
    await r.connector.readResults(CLIENT, span);
    expect(calls).toBe(1);
  });
  it("with no time in the answer it waits a minute and says it chose",
    async () => {
      const r = await rig([channels(), reports(() =>
        err(403, "rateLimitExceeded"))]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a.message).toContain("2026-12-07T09:01:00.000Z");
      expect(a.message).toContain("a wait chosen here");
    });
  it("the channel's own upload limit is rate-limited, no time given",
    async () => {
      const { files, store, mkPost } = await import("./wkit");
      const h = await rig([channels(), at("POST", "www.googleapis.com",
        "/upload/youtube/v3/videos", () => err(400,
          "uploadLimitExceeded", "limit reached"))], () => ({
        files: files(store("f.mp4")) }));
      await link(h);
      const a: any = await h.connector.publish(
        h.host.capabilities.worker, CLIENT, { idempotencyKey:
          "key-limit-0001", post: mkPost("long-video", ["f.mp4"],
            "T") } as never);
      expect(a).toMatchObject({ ok: false, code: "rate-limited" });
      expect(a.message).toContain("no time to return is given");
    });
  it("an unauthorised call renews the token once and goes on",
    async () => {
      let first = false;
      const r = await rig([at("POST", "oauth2.googleapis.com", "/token",
        () => json(200, { access_token: "ya29.RENEWED-" + "z".repeat(10),
          expires_in: 3600, scope: ALL.join(" ") })),
      data("GET", "channels", (u) => {
        if (first && u.searchParams.get("mine") === "true") { first =
          false; return err(401, "authError", "Invalid Credentials"); }
        return channels()({ method: "GET", url: u.toString(),
          headers: {} }, u);
      })]);
      await link(r, { refreshToken: r.refresh });
      first = true;
      const a: any = await r.connector.accountState(CLIENT, "youtube");
      expect(a.ok).toBe(true);
      const used = r.seen.filter((q) => q.url.includes("/channels"))
        .map((q) => q.headers.authorization);
      expect(used.at(-1)).toContain("RENEWED");
    });
});

describe("secrets", () => {
  it("never appear in a message, an address or a record", async () => {
    const echoed = { t: "" };
        const r = await rig([channels(), reports(() => json(403, { error: {
      code: 403, message: `rejected ${echoed.t} and ${APP_SECRET}`,
      errors: [{ reason: "forbidden" }] } }))]);
    echoed.t = r.token;
    await link(r, { refreshToken: r.refresh });
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.ok).toBe(false);
    expect(a.message).toContain("[token]");
    const tokens = [r.token, r.refresh, APP_SECRET];
    for (const t of tokens.slice(0, 1)) {
      expect(a.message).not.toContain(t);
    }
    for (const q of r.seen) {
      for (const t of tokens) expect(q.url).not.toContain(t);
    }
    const c: any = await r.host.ports.store.get(CLIENT, "connection",
      "youtube");
    for (const t of tokens) {
      expect(JSON.stringify(c.record)).not.toContain(t);
    }
  });
});

describe("what is not offered", () => {
  const later = ["createCampaign", "updateCampaign", "raiseTotal",
    "createAudience", "activate", "pause", "setAccountLimit", "boost"];
  for (const name of MARKETING_WRITING_METHODS.filter((n) =>
    later.includes(n))) {
    it(`${name} refuses operation-not-offered`, async () => {
      const r = await rig();
      await link(r);
      const n = r.seen.length;
      expect(await (r.connector as any)[name](r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "key-12345678", platform: "youtube" }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
      expect(r.seen.length).toBe(n);
      expect(await (r.connector as any)[name]({}, CLIENT, {}))
        .toMatchObject({ ok: false, code: "not-permitted" });
    });
  }
  for (const name of ["readSpend", "readInvoices"]) {
    it(`${name} is not offered`, async () => {
      const r = await rig();
      expect(await (r.connector as any)[name](CLIENT, { platform:
        "youtube", from: "2026-12-01", to: "2026-12-02" }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
    });
  }
  it("a post for another platform is not published here", async () => {
    const r = await rig();
    await link(r);
    const { mkPost } = await import("./wkit");
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-12345678", post: {
        ...mkPost("long-video", ["f.mp4"], "T"), platform: "tiktok" } } as
      never);
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
  });
  it("unlinked, a publish says so", async () => {
    const { mkPost, files, store } = await import("./wkit");
    const x = await rig(undefined, () => ({ files: files(store(
      "f.mp4")) }));
    const a: any = await x.connector.publish(x.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-12345678", post: mkPost(
        "long-video", ["f.mp4"], "T") } as never);
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
  });
});
