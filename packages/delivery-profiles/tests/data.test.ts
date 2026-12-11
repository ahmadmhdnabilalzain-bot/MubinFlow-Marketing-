// The data is sound: every figure has its page and day, or says the
// platform publishes nothing and gives the basis.
import { describe, expect, it } from "vitest";
import { MarketingPlatformId } from "@payroll/contract";
import {
  DeliveryProfile, NOT_FOUND, PROFILES, SOURCES, factFor, getProfile,
  profilesFor, readOn,
} from "../src/index";

const SKIP = new Set(["id", "platform", "placement", "kind", "use",
  "paid", "keep", "encode", "facts", "notes"]);

/** Every path to a stated figure of a profile. */
function paths(v: unknown, at: string): string[] {
  if (v === null || typeof v !== "object" || Array.isArray(v)) return [at];
  return Object.entries(v).flatMap(([k, x]) => paths(x, `${at}.${k}`));
}
const stated = (p: DeliveryProfile) => Object.entries(p)
  .filter(([k]) => !SKIP.has(k)).flatMap(([k, v]) =>
    paths(v, k));

describe("the profile data", () => {
  it("is valid and has unique ids", () => {
    const ids = PROFILES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PROFILES) DeliveryProfile.parse(p);
  });

  it("covers every platform the contract names for publishing", () => {
    const named = MarketingPlatformId.options.filter((o) =>
      !["google-analytics", "search-console", "tag-manager"]
        .includes(o));
    for (const id of named) {
      expect(profilesFor(id).length, id).toBeGreaterThan(0);
    }
  });

  it("covers a picture, a short film and a cover where offered", () => {
    for (const id of ["instagram.feed-image", "instagram.carousel-item",
      "instagram.reel", "instagram.story-video", "instagram.reel-cover",
      "instagram.profile-picture", "youtube.long-film", "youtube.short",
      "youtube.thumbnail", "facebook.reel", "tiktok.short-film",
      "linkedin.video", "linkedin.document", "x.video"]) {
      expect(getProfile(id), id).toBeDefined();
    }
  });

  it("gives every stated figure a fact, and no fact stands alone",
    () => {
      const bad: string[] = [];
      for (const p of PROFILES) {
        const all = stated(p);
        for (const path of all) {
          if (!factFor(p, path)) bad.push(`${p.id} lacks ${path}`);
        }
        for (const key of Object.keys(p.facts)) {
          const used = all.some((x) => x === key
            || x.startsWith(key + "."));
          if (!used) bad.push(`${p.id} fact ${key} has no figure`);
        }
      }
      expect(bad).toEqual([]);
    });

  it("names a real page for a published fact, a basis for the rest",
    () => {
      for (const p of PROFILES) {
        for (const [key, fact] of Object.entries(p.facts)) {
          const at = `${p.id} ${key}`;
          const src = fact.src ? SOURCES[fact.src] : undefined;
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
      }
    });

  it("dates every row and writes each address in full", () => {
    for (const p of PROFILES) expect(readOn(p)).toMatch(/^2026-12-\d\d$/);
    for (const s of Object.values(SOURCES)) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.readOn).toMatch(/^2026-12-\d\d$/);
    }
  });

  it("sets encoder settings from each row", () => {
    for (const p of PROFILES.filter((x) => x.kind !== "document")) {
      expect(p.encode?.tool, p.id).toBe("ffmpeg");
    }
    const reel = getProfile("instagram.reel")!.encode!;
    expect(reel.video).toContain("libx264");
    expect(reel.video).toContain("+cgop");
    expect(reel.container).toContain("+faststart");
    expect(reel.container).toContain("-use_editlist");
    expect(reel.filters).toContain("scale=1080:1920:flags=lanczos");
  });

  it("lists what was not found", () => {
    expect(NOT_FOUND.length).toBeGreaterThan(0);
  });
});
