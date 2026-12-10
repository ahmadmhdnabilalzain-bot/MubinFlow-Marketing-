// The new checker holds real small files to the new rows.
import { describe, expect, it } from "vitest";
import {
  checkAudioFile, checkEmailHtml, checkExtraFile, getExtraProfile,
  extraStaleness,
} from "../src/index";
import { AAC, H264, make, tone, video } from "./kit";

const P = (id: string) => getExtraProfile(id)!;
const NOW = { now: "2026-12-11" };
const colour = (size: string, c: string) => ["-f", "lavfi", "-i",
  `color=c=${c}:s=${size}:d=1`, "-frames:v", "1"];

describe("display sizes", () => {
  it("passes a 300 x 250 png and refuses another size", async () => {
    const good = make("png", colour("300x250", "blue"));
    expect((await checkExtraFile(good, P("display.google-300x250"),
      NOW)).ok).toBe(true);
    const bad = make("png", colour("310x250", "blue"));
    const r = await checkExtraFile(bad, P("display.google-300x250"),
      NOW);
    expect(r.ok).toBe(false);
    expect(r.differences.join(" ")).toContain("at most 300 x 250");
  });
  it("refuses a file type the page does not list", async () => {
    const f = make("bmp", colour("300x250", "blue"));
    const r = await checkExtraFile(f, P("display.google-300x250"), NOW);
    expect(r.ok).toBe(false);
  });
});

describe("marketplace and search-ad pictures", () => {
  it("refuses a main image whose edge is not white", async () => {
    const dark = make("png", colour("1000x1000", "gray"));
    const r = await checkExtraFile(dark, P("amazon.main-image"), NOW);
    expect(r.ok).toBe(false);
    expect(r.differences.join(" ")).toContain("pure white");
  });
  it("passes a white-edged main image and refuses 400 px", async () => {
    const white = make("png", ["-f", "lavfi", "-i",
      "color=c=white:s=1200x1200:d=1", "-vf",
      "drawbox=x=300:y=300:w=600:h=600:color=red:t=fill",
      "-frames:v", "1"]);
    expect((await checkExtraFile(white, P("amazon.main-image"),
      NOW)).ok).toBe(true);
    const small = make("png", colour("400x400", "white"));
    const r = await checkExtraFile(small, P("amazon.main-image"), NOW);
    expect(r.differences.join(" ")).toContain("longer side is 400");
  });
  it("advises the delivered side but does not refuse it", async () => {
    const f = make("png", colour("1000x1000", "white"));
    const r = await checkExtraFile(f, P("amazon.main-image"), NOW);
    expect(r.ok).toBe(true);
    expect(r.advice.join(" ")).toContain("2");
  });
  it("holds an Apple screenshot to the sizes listed", async () => {
    const f = make("png", colour("1260x2736", "red"));
    const id = "apple-ads.screenshot-iphone-6-9";
    expect((await checkExtraFile(f, P(id), NOW)).ok).toBe(true);
    const g = make("png", colour("1000x2000", "red"));
    const r = await checkExtraFile(g, P(id), NOW);
    expect(r.differences.join(" ")).toContain("takes 1260 x 2736");
  });
  it("holds a Microsoft 1.91:1 image to its floor", async () => {
    const ok = make("jpg", colour("704x368", "red"));
    expect((await checkExtraFile(ok, P("microsoft-ads.image-191x100"),
      NOW)).differences).toEqual([]);
    const low = make("jpg", colour("600x314", "red"));
    expect((await checkExtraFile(low, P("microsoft-ads.image-191x100"),
      NOW)).ok).toBe(false);
  });
});

describe("a film for an app preview", () => {
  it("refuses 10 seconds and passes 16", { timeout: 60_000 }, async () => {
    const mk = (secs: number) => make("mp4", [...video("886x1920", 30,
      secs), ...tone(secs), ...H264, ...AAC, "-ar", "48000",
    "-shortest"]);
    const p = P("apple-ads.app-preview-iphone");
    const r = await checkExtraFile(mk(10), p, NOW);
    expect(r.ok).toBe(false);
    expect(r.differences.join(" ")).toContain("at least 15");
    expect((await checkExtraFile(mk(16), p, NOW)).ok).toBe(true);
  });
});

describe("audio spots", () => {
  const spot = (hz: number, vol: number, secs = 10) => make("wav", [
    ...tone(secs, hz), "-af", `volume=${vol}`, "-ac", "2"]);
  it("passes a spot on target and refuses one far off", async () => {
    const p = P("audio.spotify-spot");
    const far = await checkAudioFile(spot(44100, 0.3), p, NOW);
    expect(far.measured.loudness).toBeDefined();
    expect(far.differences.join(" ")).toContain("loudness is");
    const near = await checkAudioFile(spot(44100, 1.8), p, NOW);
    expect(near.measured.loudness!.integratedLufs).toBeGreaterThan(-17);
    expect(near.differences).toEqual([]);
  });
  it("refuses 48 kHz and a spot over 30 seconds", async () => {
    const p = P("audio.spotify-spot");
    const r = await checkAudioFile(spot(48000, 1.8, 35), p, NOW);
    expect(r.ok).toBe(false);
    const text = r.differences.join(" ");
    expect(text).toContain("sample rate is 48000");
    expect(text).toContain("length is");
  });
  it("holds a UAE radio spot to the EBU target", async () => {
    const r = await checkAudioFile(spot(48000, 0.5),
      P("broadcast.uae-radio-spot"), NOW);
    expect(r.differences.join(" ")).toContain("-23 LUFS");
  });
});

describe("email", () => {
  const pic = (alt: string) => `<img src="a.png" ${alt}>`;
  it("refuses a picture with no alt text", () => {
    const r = checkEmailHtml(`<table width="600">${pic("")}`
      + `${pic('alt="Fresh bread"')}</table>`);
    expect(r.ok).toBe(false);
    expect(r.differences[0]).toContain("1 of 2 pictures");
  });
  it("advises on a message over the clipping size and a wide body", () => {
    const html = `<table width="800">${pic('alt="x"')}`
      + `${"<p>word</p>".repeat(12000)}</table>`;
    const r = checkEmailHtml(html);
    expect(r.ok).toBe(true);
    expect(r.advice.join(" ")).toContain("may be clipped");
    expect(r.advice.join(" ")).toContain("800 px wide");
  });
  it("holds an email picture to its width", async () => {
    const wide = make("png", colour("1600x400", "red"));
    const r = await checkExtraFile(wide, P("email.image"), NOW);
    expect(r.advice.join(" ")).toContain("width is 1600");
  });
});

describe("how old a row is", () => {
  it("says so when a paid row was read over 90 days ago", () => {
    const s = extraStaleness(P("display.google-300x250"),
      { now: "2027-04-01" });
    expect(s?.message).toContain("read the platform's pages again");
    expect(extraStaleness(P("display.google-300x250"), NOW)).toBeNull();
  });
});
