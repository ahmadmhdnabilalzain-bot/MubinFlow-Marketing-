// The new rows are sound: valid, sourced or marked "confirm with the
// platform", with no DOOH row (that belongs to another unit).
import { describe, expect, it } from "vitest";
import {
  ALL_SOURCES, getProfile, EXTRA_NOT_FOUND, EXTRA_PROFILES, ExtraProfile,
  extraProfilesFor, extraReadOn, factFor, getExtraProfile,
  type DeliveryProfile,
} from "../src/index";

const SKIP = new Set(["id", "platform", "placement", "kind", "use",
  "paid", "keep", "encode", "facts", "notes"]);
function paths(v: unknown, at: string): string[] {
  if (v === null || typeof v !== "object" || Array.isArray(v)) return [at];
  return Object.entries(v).flatMap(([k, x]) => paths(x, `${at}.${k}`));
}
const stated = (p: ExtraProfile) => Object.entries(p)
  .filter(([k]) => !SKIP.has(k)).flatMap(([k, v]) => paths(v, k));
const asBase = (p: ExtraProfile) => p as unknown as DeliveryProfile;

describe("the new profile data", () => {
  it("is valid with unique ids, and has no DOOH row", () => {
    const ids = EXTRA_PROFILES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of EXTRA_PROFILES) ExtraProfile.parse(p);
    expect(ids.filter((i) => /dooh/i.test(i))).toEqual([]);
  });

  it("covers display, marketplace, search ads, audio, broadcast, email",
    () => {
      for (const id of ["display.google-300x250",
        "display.google-728x90", "amazon.main-image",
        "microsoft-ads.image-191x100", "apple-ads.app-preview-iphone",
        "audio.spotify-spot", "broadcast.uae-tv-hd-spot",
        "email.html-body", "email.image"]) {
        expect(getExtraProfile(id), id).toBeDefined();
      }
      expect(extraProfilesFor("google-display")).toHaveLength(20);
    });

  it("gives every stated figure a fact, and no fact stands alone", () => {
    const bad: string[] = [];
    for (const p of EXTRA_PROFILES) {
      const all = stated(p);
      for (const path of all) {
        if (!factFor(asBase(p), path)) bad.push(`${p.id} lacks ${path}`);
      }
      for (const key of Object.keys(p.facts)) {
        const used = all.some((x) => x === key || x.startsWith(key + "."));
        if (!used) bad.push(`${p.id} fact ${key} has no figure`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("names a real page for a published fact, a basis for the rest",
    () => {
      for (const p of EXTRA_PROFILES) {
        for (const [key, fact] of Object.entries(p.facts)) {
          const at = `${p.id} ${key}`;
          const src = fact.src ? ALL_SOURCES[fact.src] : undefined;
          if (fact.status === "published") {
            expect(src?.by, at).toBe("platform");
          } else if (fact.status === "third-party") {
            expect(src?.by, at).toBe("third-party");
            expect(fact.basis, at).toBeTruthy();
          } else {
            expect(fact.basis, at).toBeTruthy();
            expect(fact.on, at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
          }
        }
        expect(extraReadOn(p)).toMatch(/^2026-12-/);
      }
    });

  it("writes every address in full, dated", () => {
    for (const s of Object.values(ALL_SOURCES)) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.readOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("says 'confirm with the platform' wherever a page was not read",
    () => {
      for (const p of [...extraProfilesFor("uae-broadcast"),
        ...extraProfilesFor("email")]) {
        const text = JSON.stringify(p);
        expect(text, p.id).toContain("confirm with the platform");
      }
      for (const g of EXTRA_NOT_FOUND) {
        expect(g.what, g.where).toContain("onfirm with the platform");
      }
      expect(EXTRA_NOT_FOUND.map((g) => g.where)).toContain("noon");
    });

  it("holds the published figures read", () => {
    expect(getExtraProfile("display.google-300x250")!.fileBytes!.max)
      .toBe(153_600);
    const ms = getExtraProfile("microsoft-ads.image-191x100")!;
    expect(ms.pixels!.min).toEqual({ w: 703, h: 368 });
    expect(ms.pixels!.max).toEqual({ w: 2592, h: 2048 });
    const prev = getExtraProfile("apple-ads.app-preview-iphone")!;
    expect(prev.lengthSeconds).toEqual({ min: 15, max: 30 });
    const sp = getExtraProfile("audio.spotify-spot")!;
    expect(sp.loudness!.targetLufs).toBe(-16);
    expect(sp.loudness!.maxTruePeakDb).toBe(-2);
    expect(sp.audio!.bitRateKbps).toEqual({ min: 192, max: 320 });
    expect(getExtraProfile("amazon.main-image")!.longestSide)
      .toMatchObject({ min: 500, max: 10_000 });
  });

  it("holds the settled frame rates for Instagram and LinkedIn", () => {
    const reel = getProfile("instagram.reel")!;
    expect(reel.frameRate).toMatchObject({ min: 23, max: 60, deliver: 30 });
    expect(getProfile("linkedin-ads.video-vertical")!.frameRate)
      .toMatchObject({ max: 29.97, deliver: 29.97 });
  });

  it("sets encoder settings for pictures and films", () => {
    const prev = getExtraProfile("apple-ads.app-preview-iphone")!;
    expect(prev.encode?.video).toContain("libx264");
    expect(getExtraProfile("display.google-300x250")!.encode?.image)
      .toContain("mjpeg");
  });
});
