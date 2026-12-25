// DOOH profiles: data, the spec checker on real files, legibility.
import { describe, expect, it } from "vitest";
import {
  ARABIC_LETTER_MARGIN, checkDoohFile, checkDoohMeasured,
  checkLegibility, contrastRatio, DoohProfile, DOOH_PROFILES,
  DOOH_SOURCES, getDoohProfile, letterNeed, physicalCm,
  resolutionFor, type DoohProfile as P,
} from "../src/index";
import { H264, make, tone, video } from "./kit";
import { filmSizeProblem } from "../../../org/film-sizes.mjs";

const prof = (id: string): P => getDoohProfile(id)!;

describe("the profiles as data", () => {
  it("all parse and name only sources that were read", () => {
    for (const p of DOOH_PROFILES) {
      expect(() => DoohProfile.parse(p)).not.toThrow();
      for (const f of Object.values(p.facts)) {
        if (f.status === "published") {
          expect(f.src?.length).toBeGreaterThan(0);
          for (const s of f.src!) expect(DOOH_SOURCES[s]).toBeDefined();
        } else expect(f.note).toMatch(/confirm with the operator/);
      }
    }
  });
  it("has unique ids and the common UAE sizes", () => {
    const ids = DOOH_PROFILES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ["dooh.video.1920x1080", "dooh.video.1080x1920",
      "dooh.still.1400x400", "dooh.still.840x400", "dooh.spectacular"]) {
      expect(ids).toContain(id);
    }
  });
  it("holds no video larger than 1080p: no 4K film is made (5ay)", () => {
    const big = DOOH_PROFILES.filter((p) => p.kind === "video" && p.pixels
      && filmSizeProblem(p.pixels.w, p.pixels.h));
    expect(big.map((p) => p.id)).toEqual([]);
  });
  it("marks safe area and reading distance as to confirm", () => {
    for (const p of DOOH_PROFILES) {
      expect(p.facts.safeArea?.status).toBe("confirm");
      expect(p.facts.viewMetres?.status).toBe("confirm");
    }
  });
  it("gives the spectacular no size", () => {
    const s = prof("dooh.spectacular");
    expect(s.pixels).toBeUndefined();
    expect(s.facts.pixels?.status).toBe("confirm");
  });
  it("keeps every source page dated", () => {
    for (const s of Object.values(DOOH_SOURCES)) {
      expect(s.readOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("the spec checker on files", { timeout: 60_000 }, () => {
  const silent = [...video("1920x1080", 30, 10), ...H264];
  it("passes a silent 1080p 30 fps 10 s file", async () => {
    const f = make("mp4", [...silent, "-b:v", "3000k"]);
    const r = await checkDoohFile(f, prof("dooh.video.1920x1080"), "animation");
    expect(r.differences).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.confirm.join(" ")).toMatch(/safe area/);
    expect(r.notMeasured.join(" ")).toMatch(/colour/);
  });
  it("refuses another size on a fixed-pixel screen", async () => {
    const f = make("mp4", [...video("1280x720", 30, 10), ...H264]);
    const r = await checkDoohFile(f, prof("dooh.video.1920x1080"), "animation");
    expect(r.ok).toBe(false);
    expect(r.differences.join()).toMatch(/exactly 1920 x 1080/);
  });
  it("refuses a length that is not 8, 10, 15 or 30", async () => {
    const f = make("mp4", [...video("1920x1080", 30, 12), ...H264]);
    const r = await checkDoohFile(f, prof("dooh.video.1920x1080"), "animation");
    expect(r.differences.join()).toMatch(/length is 12/);
  });
  it("refuses 60 fps and accepts 29.97", async () => {
    const hi = make("mp4", [...video("1920x1080", 60, 1), ...H264]);
    const lo = make("mp4", [...video("1920x1080", 30000 / 1001, 1),
      ...H264]);
    const p = prof("dooh.video.1920x1080");
    expect((await checkDoohFile(hi, p, "animation")).differences.join())
      .toMatch(/frame rate is 60/);
    expect((await checkDoohFile(lo, p, "animation")).differences.join())
      .not.toMatch(/frame rate/);
  });
  it("advises on sound but does not refuse for it", async () => {
    const f = make("mp4", [...video("1920x1080", 30, 10),
      ...tone(10), ...H264, "-b:v", "3000k", "-c:a", "aac"]);
    const r = await checkDoohFile(f, prof("dooh.video.1920x1080"), "animation");
    expect(r.ok).toBe(true);
    expect(r.advice.join()).toMatch(/silent by default/);
  });
  it("refuses a still where a film is wanted", async () => {
    const f = make("png", ["-f", "lavfi", "-i", "testsrc=size=1400x400",
      "-frames:v", "1"]);
    const r = await checkDoohFile(f, prof("dooh.video.1400x400"), "animation");
    expect(r.ok).toBe(false);
    const ok = await checkDoohFile(f, prof("dooh.still.1400x400"), "animation");
    expect(ok.differences).toEqual([]);
  });
  it("refuses an odd size and a wrong type from measured facts", () => {
    const r = checkDoohMeasured({ kind: "video", format: "webm",
      bytes: 100, width: 1921, height: 1080, durationS: 10,
      frameRate: 30, videoCodec: "vp9", bitRateKbps: 6000 },
    prof("dooh.video.1920x1080"));
    const d = r.differences.join("\n");
    expect(d).toMatch(/file type is webm/);
    expect(d).toMatch(/video codec is vp9/);
    expect(d).toMatch(/under 5000/);
    expect(d).toMatch(/odd pixel count/);
  });
  it("leaves a spectacular's size to the operator", () => {
    const r = checkDoohMeasured({ kind: "video", format: "mp4",
      bytes: 1, width: 4096, height: 1024, durationS: 10 },
    prof("dooh.spectacular"));
    expect(r.differences).toEqual([]);
    expect(r.confirm.join()).toMatch(/spectacular specs vary/);
  });
});

describe("legibility against distance", () => {
  it("reads Lamar's rows in centimetres", () => {
    const n = letterNeed(45.72); // 150 ft
    expect(n.minCm).toBe(10.2);
    expect(n.comfortCm).toBe(20.3);
    expect(letterNeed(167).minCm).toBe(50.8); // about 548 ft
  });
  it("says nothing outside 30 to 183 m", () => {
    expect(letterNeed(10).covered).toBe(false);
    expect(letterNeed(250).covered).toBe(false);
    const v = checkLegibility({ heightCm: 5, distanceM: 10 });
    expect(v.confirm).toBe(true);
    expect(v.advice.join()).toMatch(/confirm with the operator/);
  });
  it("fails text under the least height", () => {
    const v = checkLegibility({ heightCm: 8, distanceM: 45.72 });
    expect(v.ok).toBe(false);
    expect(v.failures.join()).toMatch(/8 cm/);
  });
  it("adds a margin for Arabic", () => {
    const l = letterNeed(45.72, "latin").minCm!;
    const a = letterNeed(45.72, "arabic").minCm!;
    expect(a).toBeCloseTo(l * (1 + ARABIC_LETTER_MARGIN), 0);
    expect(checkLegibility({ heightCm: l, distanceM: 45.72,
      script: "arabic" }).ok).toBe(false);
  });
  it("advises between the least and the comfortable height", () => {
    const v = checkLegibility({ heightCm: 15, distanceM: 45.72 });
    expect(v.ok).toBe(true);
    expect(v.advice.join()).toMatch(/comfortable/);
  });
  it("holds contrast to the floor and the outdoor aim", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("nope", "#fff")).toBeNull();
    const low = checkLegibility({ heightCm: 30, distanceM: 45.72,
      textColour: "#777777", groundColour: "#888888" });
    expect(low.ok).toBe(false);
    const mid = checkLegibility({ heightCm: 30, distanceM: 45.72,
      textColour: "#767676", groundColour: "#ffffff" });
    expect(mid.ok).toBe(true);
    expect(mid.advice.join()).toMatch(/7:1/);
  });
});

describe("pixel pitch and physical size", () => {
  it("matches the IAB 4 mm example: 1280 x 720 at 16.8 x 9.5 ft", () => {
    const r = resolutionFor(4, 16.8 * 0.3048, 9.5 * 0.3048);
    expect(r.w).toBeGreaterThanOrEqual(1270);
    expect(r.w).toBeLessThanOrEqual(1285);
    expect(r.h).toBeGreaterThanOrEqual(715);
    expect(r.h).toBeLessThanOrEqual(725);
  });
  it("turns pixels on a face into centimetres", () => {
    expect(physicalCm(108, 5.4, 1080)).toBeCloseTo(54, 5);
  });
});
