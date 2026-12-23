// TikTok needs the client's own choices for each post: asked once per
// account, stored, sent as chosen; no choice, no post.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { POSTS, type PostResult } from "../src/schedule-core";
import { saveChoice, waitingPosts } from "../src/schedule-post-tiktok";
import { runPostUnit } from "../src/schedule-send";
import { ACCOUNTS, piece, rig } from "./schedule-kit";

const C = "demo-bakery", AT = "2026-12-21T06:10:00.000Z";
const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const film = { name: "a.mp4", contentType: "video/mp4",
  bytes: new Uint8Array(8) };
const CHOICE = { who: "PUBLIC_TO_EVERYONE", comment: false, duet: true,
  stitch: false, commercial: "none", consent: true };

const tiktok = (ids = ["s1", "s2"]) => rig({ accounts: [...ACCOUNTS, {
  accountId: "tt1", platform: "tiktok", username: "bakery",
  profileId: "p1", ads: false }],
cfg: { platforms: ["tiktok"], campaign: false },
pieces: ids.map((id) => piece({ id, platform: "tiktok", media: [film],
  approval: signed })) });

async function asked() {
  const r = tiktok();
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick(AT);
  return r;
}
const save = (r: Awaited<ReturnType<typeof asked>>, id: string,
  o: object = {}) => saveChoice(r.records, C, "o1", id,
  { ...CHOICE, ...o }, "Mariam", AT);
const asks = async (r: Awaited<ReturnType<typeof asked>>) =>
  (await queuedMessages(r.records, C))
    .filter((m) => m.key.includes("tiktok-ask"));
const sent = (r: Awaited<ReturnType<typeof asked>>) => r.fake.calls
  .filter((c) => c.method === "POST" && c.url.endsWith("/posts"))
  .map((c) => (c.body as { platforms: { platformOptions:
    Record<string, unknown> }[] }).platforms[0]!.platformOptions);

describe("a TikTok post with no choice yet", () => {
  it("is not queued, and the account is asked once", async () => {
    const r = await asked();
    await r.tick("2026-12-21T06:20:00.000Z");
    expect(r.queue).toEqual([]);
    expect(await asks(r)).toHaveLength(1);
    const w = await waitingPosts(r.records, C, AT);
    expect(w.map((x) => x.piece)).toEqual(["s1", "s2"]);
    expect(w[0]!.allowed.levels).toContain("PUBLIC_TO_EVERYONE");
  });
  it("goes as chosen, post by post, once the client chooses", async () => {
    const r = await asked();
    expect(await save(r, "s1")).toEqual({ ok: true });
    await r.tick("2026-12-21T06:20:00.000Z");
    expect(r.queue).toHaveLength(1);
    expect(await r.drain(AT)).toEqual(["posted"]);
    expect(sent(r)[0]).toMatchObject({ privacyLevel:
      "PUBLIC_TO_EVERYONE", allowComment: false, allowDuet: false,
    allowStitch: false, commercialContentType: "none",
    expressConsentGiven: true });
  });
  it("is refused at the send too, in words", async () => {
    const r = await asked();
    await save(r, "s1");
    await r.tick("2026-12-21T06:20:00.000Z");
    const unit = r.queue[0]!.payload as never;
    await r.records.put("tiktok-post-choice", `${C}/o1/s1/f1`,
      undefined as never);
    await expect(runPostUnit(r.e, r.ports, C, "o1", unit, AT))
      .rejects.toThrow(/post refused: tiktok-choices-missing/);
    expect((await r.records.get<PostResult>(POSTS, `${C}/o1/s1`))?.state)
      .toBe("held");
    expect(sent(r)).toEqual([]);
  });
});

describe("the client's list", () => {
  it("drops a post once sent or past its time", async () => {
    const r = await asked();
    await save(r, "s1");
    await r.tick("2026-12-21T06:20:00.000Z");
    await r.drain(AT);
    const left = async (at: string) =>
      (await waitingPosts(r.records, C, at)).map((x) => x.piece);
    expect(await left(AT)).toEqual(["s2"]);
    expect(await left("2027-02-01T00:00:00.000Z")).toEqual([]);
  });
  it("is not read from Zernio again at every tick", async () => {
    const r = await asked();
    const reads = () => r.fake.calls.filter((c) =>
      c.url.includes("publishing-limits")).length;
    const before = reads();
    await r.tick("2026-12-21T06:20:00.000Z");
    expect(reads()).toBe(before);
  });
});

describe("the client's choice", () => {
  it("is refused when it cannot be published", async () => {
    const r = await asked();
    const why = async (o: object) => (await save(r, "s1", o) as
      { why?: string }).why;
    expect(await why({ consent: false })).toBe("consent");
    expect(await why({ who: "NOBODY" })).toBe("who");
    expect(await why({ who: "" })).toBe("who");
    expect(await why({ who: "SELF_ONLY", commercial: "brand_content" }))
      .toBe("who");
    expect(await why({ commercial: "" })).toBe("commercial");
    expect((await save(r, "nope")) as object)
      .toEqual({ ok: false, why: "no-post" });
  });
});
