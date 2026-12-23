import { describe, expect, it } from "vitest";
import {
  contentFingerprint, createZernio, creatorInfoRequest, fakeZernio,
  mediaFault, postMediaFault, readCreatorInfo, tiktokSettingsFor,
  diskFile, type ByteFile, type MediaFile,
} from "../src";
import {
  FILM, growth, sparseFilm,
} from "../../marketing/tests/marketing/film-kit";

const img = (n = 10, type = "image/jpeg"): ByteFile => ({ name: "a.jpg",
  contentType: type, bytes: new Uint8Array(n).fill(7) });
const vid = (n = 10): ByteFile => ({ name: "a.mp4", contentType:
  "video/mp4", bytes: new Uint8Array(n).fill(9) });

describe("the media route", () => {
  it("presigns, PUTs the bytes with no key, and returns the address",
    async () => {
      const f = fakeZernio([]);
      const z = createZernio({ apiKey: "sekret", http: f.http });
      const up = await z.upload(img());
      expect(up.publicUrl).toBe("https://cdn.fake/m1");
      expect(up.sha256).toMatch(/^[0-9a-f]{64}$/);
      const put = [...f.uploads.values()][0]!;
      expect(put).toMatchObject({ type: "image/jpeg", bytes: 10 });
      expect(put.auth).toBeUndefined(); // storage is never sent the key
      expect(f.calls[0]!.url).toContain("/media/uploads");
    });
  it("planted: a failed presign or upload is an error, not a post",
    async () => {
      const f = fakeZernio([]);
      f.failNext("/media/uploads", [500]);
      const z = createZernio({ apiKey: "k", http: f.http });
      await expect(z.upload(img())).rejects.toThrow(/presign failed/);
    });
});

describe("what a platform takes", () => {
  it("passes a file inside the limits", () => {
    expect(mediaFault("instagram", img())).toBeNull();
    expect(mediaFault("tiktok", vid())).toBeNull();
  });
  it("planted: wrong type, too big, empty, unknown platform", () => {
    expect(mediaFault("instagram", img(10, "image/webp")))
      .toMatch(/not taken/);
    expect(mediaFault("instagram", img(9 * 1024 * 1024)))
      .toMatch(/over the instagram limit/);
    expect(mediaFault("instagram", img(0))).toMatch(/empty/);
    expect(mediaFault("snapchat", img())).toMatch(/takes no media/);
    expect(mediaFault("youtube", img())).toMatch(/not taken/);
  });
  it("planted: a post that lacks the media its platform needs", () => {
    const p = (platform: string, items: { type: "image" | "video" }[]) =>
      postMediaFault({ platforms: [{ platform }], mediaItems: items });
    expect(p("instagram", [])).toMatch(/needs a picture or a video/);
    expect(p("tiktok", [])).toMatch(/needs/);
    expect(p("youtube", [{ type: "image" }])).toMatch(/needs a video/);
    expect(p("instagram", [{ type: "image" }, { type: "video" }]))
      .toMatch(/cannot be mixed/);
    expect(p("facebook", [])).toBeNull(); // text posts are allowed there
  });
  it("posting refuses before it sends when the media is missing",
    async () => {
      const f = fakeZernio([]);
      const z = createZernio({ apiKey: "k", http: f.http });
      await expect(z.post({ content: "x", idempotencyKey: "k",
        platforms: [{ platform: "instagram", accountId: "a" }],
        publishNow: true,
        approval: { at: "2026-12-20T09:00:00Z" } }))
        .rejects.toThrow(/needs a picture/);
      expect(f.calls).toHaveLength(0);
    });
});

describe("the fingerprint is of the bytes", () => {
  it("changes when one byte changes, not when the name does", () => {
    const a = contentFingerprint("cap", [img()]);
    const renamed = { ...img(), name: "other.jpg" };
    expect(contentFingerprint("cap", [renamed])).toBe(a);
    const changed = img();
    changed.bytes[3] = 8;
    expect(contentFingerprint("cap", [changed])).not.toBe(a);
    expect(contentFingerprint("cap2", [img()])).not.toBe(a);
  });
});

describe("TikTok's required settings", () => {
  const info = readCreatorInfo({ privacyLevels: ["PUBLIC_TO_EVERYONE",
    "SELF_ONLY"], postingLimits: { allow_comment: { enabled: true },
    allow_duet: { enabled: false }, allow_stitch: { enabled: true } } });
  it("reads the creator's allowed levels and toggles", () => {
    expect(info).toEqual({ privacyLevels: ["PUBLIC_TO_EVERYONE",
      "SELF_ONLY"], comment: true, duet: false, stitch: true });
    expect(readCreatorInfo({})).toBeNull();
    expect(creatorInfoRequest("k", "a/b").url)
      .toContain("a%2Fb/publishing-limits");
  });
  const chosen = { who: "PUBLIC_TO_EVERYONE", comment: true, duet: true,
    stitch: false, commercial: "brand_organic", consent: true };
  it("sends both confirmations and the client's choice, within what the "
    + "creator allows", () => {
    expect(tiktokSettingsFor(info, chosen)).toEqual({
      content_preview_confirmed: true, express_consent_given: true,
      privacy_level: "PUBLIC_TO_EVERYONE", allow_comment: true,
      allow_duet: false, allow_stitch: false,
      commercialContentType: "brand_organic" });
  });
  it("planted: no choice, not read, a level not offered or no consent "
    + "gives no settings", () => {
    expect(tiktokSettingsFor(info, undefined)).toHaveProperty("refused");
    expect(tiktokSettingsFor(null, chosen)).toHaveProperty("refused");
    expect(tiktokSettingsFor({ privacyLevels: ["SELF_ONLY"], comment: true,
      duet: false, stitch: false }, chosen)).toHaveProperty("refused");
    expect(tiktokSettingsFor(info, { ...chosen, consent: false }))
      .toHaveProperty("refused");
    expect(tiktokSettingsFor(info, { ...chosen, who: "SELF_ONLY",
      commercial: "brand_content" })).toHaveProperty("refused");
  });
  it("reads v2's publishing limits, and nothing while posting is barred",
    () => {
      const v2 = { canPostMore: true, privacyLevels: [{ value:
        "SELF_ONLY", label: "Only me" }], postingLimits: {
        interactionSettings: { allow_comment: { enabled: true } } } };
      expect(readCreatorInfo(v2)).toMatchObject({ privacyLevels:
        ["SELF_ONLY"], comment: true, duet: false });
      expect(readCreatorInfo({ ...v2, canPostMore: false })).toBeNull();
    });
  it("the fake answers a dry run and creator-info", async () => {
    const f = fakeZernio([]);
    const z = createZernio({ apiKey: "k", http: f.http });
    expect(await z.tiktokInfo("tt1")).not.toBeNull();
    const r = await z.post({ content: "x", idempotencyKey: "d1", dryRun:
      true, mediaItems: [{ type: "video", url: "https://cdn.fake/m1" }],
    platforms: [{ platform: "tiktok", accountId: "tt1" }],
    publishNow: true });
    expect(r.body).toMatchObject({ valid: true }); // POST /posts/validations
    expect(f.calls.at(-1)!.url).toContain("/posts/validations");
    expect(f.posts.size).toBe(0); // a dry run saves nothing
  });
});

describe("a film of 600 MiB goes up from disk, in pieces", () => {
  it("is hashed and sent without being held whole", async () => {
    const film = await sparseFilm();
    let up: Awaited<ReturnType<ReturnType<typeof createZernio>["upload"]>>;
    const f = fakeZernio([]);
    const z = createZernio({ apiKey: "sekret", http: f.http });
    const grew = await growth(async () => {
      const d: MediaFile = await diskFile(film.path, "film.mp4",
        "video/mp4");
      expect(mediaFault("tiktok", d)).toBeNull();
      up = await z.upload(d);
    });
    expect(up!.sha256).toMatch(/^[0-9a-f]{64}$/);
    const put = [...f.uploads.values()][0]!;
    expect(put).toMatchObject({ type: "video/mp4", bytes: FILM });
    expect(put.auth).toBeUndefined();
    expect(grew).toBeLessThan(FILM / 4);
  }, 120_000);
});
