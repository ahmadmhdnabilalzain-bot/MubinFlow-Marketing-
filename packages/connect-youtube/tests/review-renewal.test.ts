// A renewal that meets a change to the link, a cover met by an ended
// token, fields that cannot be used, and uploads left unread.
import { describe, expect, it } from "vitest";
import {
  at, data, json, link, mkPost, publish, ready, rig, store, files,
  ytServer, CLIENT,
} from "./wkit";
import { channels, scripted } from "./kit";
import type { Handler, Rig } from "./kit";

const TOKEN = "oauth2.googleapis.com";
const fresh = (): Handler => {
  let n = 0;
  return at("POST", TOKEN, "/token", () => json(200, {
    access_token: `ya29.renewed-token-${++n}`, expires_in: 3600 }));
};
const grant = (r: Rig) => ({ refreshToken: r.refresh, accessSeconds: 3600 });
const renew = (r: Rig) => r.signIn.renew(r.host.capabilities.link, CLIENT);
const state = (r: Rig) => r.connector.accountState(CLIENT, "youtube");

describe("renewing", () => {
  it("answers both of two renewals made at once", async () => {
    const r = await rig([channels(), fresh()]);
    await link(r, grant(r));
    const both = await Promise.all([renew(r), renew(r)]);
    expect(both.map((x) => x.ok)).toEqual([true, true]);
    expect((await state(r)).ok).toBe(true);
  });
  it("does not replace a grant linked while Google answered", async () => {
    let during: (() => Promise<unknown>) | undefined;
    const s = scripted(channels(), fresh());
    const r = await rig([], () => ({ http: async (q) => {
      const now = q.url.includes(TOKEN) ? during : undefined;
      if (now) { during = undefined; await now(); }
      return s.http(q);
    } }));
    await link(r, grant(r));
    during = () => link(r, { ...grant(r), credential: "ya29.newer-grant" });
    expect((await renew(r)).ok).toBe(true);
    await state(r);
    expect(s.seen.at(-1)!.headers.authorization)
      .toBe("Bearer ya29.newer-grant");
  });
});

describe("publishing", () => {
  it("sends the cover again after renewing an ended token", async () => {
    const y = ytServer();
    let n = 0;
    const once: Handler = at("POST", "youtube.googleapis.com",
      "/upload/youtube/v3/thumbnails/set", () => n++ === 0
        ? json(401, { error: { code: 401, message: "expired" } })
        : undefined);
    const r = await rig([once, fresh(), ...y.handlers],
      () => ({ files: files(store("film.mp4", "cover.jpg")) }));
    await link(r, grant(r));
    expect(await publish(r, mkPost("long-video", ["film.mp4"], "T",
      { coverFile: "cover.jpg" }))).toMatchObject({ ok: true,
      coverSet: true });
    expect(y.seen.puts).toHaveLength(1);
  });
  it.each([
    [{ title: "t".repeat(101) }], [{ tags: "a,".repeat(400) }],
    [{ categoryId: 22 }], [{ schedule: "true", privacyStatus: "public" }],
  ])("refuses a field it would drop: %o", async (other) => {
    const y = ytServer();
    const r = await ready(y.handlers, ["film.mp4"]);
    expect(await publish(r, mkPost("long-video", ["film.mp4"], "T", other)))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(y.seen.starts).toHaveLength(0);
  });
});

describe("results", () => {
  it("says when uploads were left unread", async () => {
    const r = await rig([channels(),
      at("GET", "youtubeanalytics.googleapis.com", "/v2/reports",
        () => json(200, { columnHeaders: [], rows: [] })),
      data("GET", "playlistItems", () => json(200, { items: Array.from(
        { length: 30 }, (_, i) => ({ snippet: { resourceId: {
          videoId: `vid-number-${i}` } } })) })),
      data("GET", "videos", () => json(200, { items: [] }))]);
    await link(r);
    const out: any = await r.connector.readResults(CLIENT, {
      platform: "youtube", from: "2026-12-01", to: "2026-12-05" } as never);
    expect(out.answer.data.postsComplete).toBe(false);
  });
});
