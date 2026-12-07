// Results: the account's totals and each video's figures, a figure
// TikTok did not give shown as not given, paging with a cap.
import { describe, expect, it } from "vitest";
import { at, CLIENT, ok, rig, signedIn, tokens, user } from "./kit";

const span = { platform: "tiktok" as const, from: "2026-11-20",
  to: "2026-12-06" };
const secs = (d: string) => Date.parse(d) / 1000;
const vid = (id: string, day: string, extra: object = {}) => ({ id,
  create_time: secs(day), title: "t" + id, duration: 20, view_count: 100,
  like_count: 10, comment_count: 2, share_count: 1, ...extra });

async function build(pages: object[][], u = user(), scope?: string[]) {
  const calls: any[] = [];
  const list = at("POST", "/v2/video/list/", (r, url, body) => {
    calls.push({ body, fields: url.searchParams.get("fields") });
    const i = calls.length - 1;
    return ok({ videos: pages[i] ?? [], cursor: 1000 + i,
      has_more: i + 1 < pages.length });
  });
  const r = await rig([tokens(scope ? { scope } : {}).h, u, list]);
  await signedIn(r);
  return { r, calls };
}

describe("results", () => {
  it("gives totals, videos in the span, and what it cannot read",
    async () => {
      const { r, calls } = await build([[vid("111", "2026-12-05"),
        vid("112", "2026-11-25"), vid("113", "2026-10-01")]]);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a.ok).toBe(true);
      const d = a.answer.data;
      expect(a.answer).toMatchObject({ asData: true, platform: "tiktok" });
      expect(d.account).toMatchObject({ follower_count: 1200,
        video_count: 41, username: "demobakery" });
      expect(d.videos.map((v: any) => v.id)).toEqual(["111", "112"]);
      expect(d.videos[0]).toMatchObject({ view_count: 100,
        like_count: 10 });
      expect(calls[0].fields).toContain("view_count");
      expect(calls[0].body.max_count).toBe(20);
      const named = d.notRead.map((n: any) => n.what).join("|");
      expect(named).toContain("by day");
      expect(named).toContain("audience");
    });
  it("a missing figure is null and named, never 0", async () => {
    const v: any = vid("111", "2026-12-05");
    delete v.share_count;
    const { r } = await build([[v]]);
    const a: any = await r.connector.readResults(CLIENT, span);
    const got = a.answer.data.videos[0];
    expect(got.share_count).toBeNull();
    expect(got.like_count).toBe(10);
    expect(a.answer.data.notRead).toContainEqual({
      what: "share_count of video 111", why: "TikTok did not give it" });
  });
  it("a missing account total is null and named", async () => {
    const { r } = await build([[]], user({ likes_count: undefined }));
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.answer.data.account.likes_count).toBeNull();
    expect(a.answer.data.account.follower_count).toBe(1200);
    expect(JSON.stringify(a.answer.data.notRead))
      .toContain("likes_count");
  });
  it("walks pages by TikTok's cursor, up to a cap", async () => {
    const page = (n: number) => [vid(String(n), "2026-12-05")];
    const { r, calls } = await build([page(1), page(2), page(3),
      page(4), page(5), page(6), page(7)]);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.answer.data.videos.length).toBe(5);
    expect(calls.length).toBe(5);
    expect(calls[1].body.cursor).toBe(1000);
  });
  it("stops at the first page that passes the span's start", async () => {
    const { r, calls } = await build([[vid("1", "2026-12-05"),
      vid("2", "2026-10-01")], [vid("3", "2026-09-01")]]);
    await r.connector.readResults(CLIENT, span);
    expect(calls.length).toBe(1);
  });
  it("without the scopes it says so instead of guessing", async () => {
    const { r, calls } = await build([[]], user(), ["user.info.basic"]);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.ok).toBe(true);
    expect(calls.length).toBe(0);
    expect(a.answer.data.account.follower_count).toBeUndefined();
    const named = JSON.stringify(a.answer.data.notRead);
    expect(named).toContain("user.info.stats");
    expect(named).toContain("video.list");
  });
  it("answers the read question `results`, and refuses the rest",
    async () => {
      const { r } = await build([[vid("1", "2026-12-05")]]);
      const q = (question: string) => r.connector.read(CLIENT,
        { client: CLIENT, platform: "tiktok", question } as never);
      expect((await q("results") as any).ok).toBe(true);
      for (const n of ["audiences", "structure", "pixels"]) {
        expect(await q(n)).toMatchObject({ ok: false,
          code: "operation-not-offered" });
      }
    });
  it("refuses a bad span or another platform", async () => {
    const { r } = await build([[]]);
    for (const s of [{ ...span, from: "2026-12-06", to: "2026-12-01" },
      { ...span, from: "2026-01-01" }, { ...span, platform: "x" }]) {
      expect(await r.connector.readResults(CLIENT, s as never))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
  it("is refused when TikTok is not linked", async () => {
    const r = await rig([]);
    expect(await r.connector.readResults(CLIENT, span))
      .toMatchObject({ ok: false, code: "not-linked" });
  });
});
