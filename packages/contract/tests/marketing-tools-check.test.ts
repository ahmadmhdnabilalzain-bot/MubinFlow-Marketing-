import { describe, expect, it } from "vitest";
import {
  MARKETING_CHECK_CALLERS, MARKETING_FILM_LIMITS, MARKETING_SITE_WIDTHS,
  MarketingSiteCheckFilm, MarketingSiteCheckInput, MarketingSiteCheckOutput,
  MarketingSiteLookInput, MarketingWebCaptureInput,
} from "../src";

describe("site_check input", () => {
  it("takes a preview id or an address, one of them", () => {
    const ok = (x: unknown) => MarketingSiteCheckInput.safeParse(x).success;
    expect(ok({ preview: "pv_abc1" })).toBe(true);
    expect(ok({ address: "https://site.example/" })).toBe(true);
    expect(ok({})).toBe(false);
    expect(ok({ preview: "pv_abc1", address: "https://site.example/" }))
      .toBe(false);
  });

  it("never takes a free address as a preview", () => {
    const ok = (x: unknown) => MarketingSiteCheckInput.safeParse(x).success;
    expect(ok({ preview: "http://127.0.0.1:3000/" })).toBe(false);
    expect(ok({ preview: "abc" })).toBe(false);
    expect(ok({ address: "https://site.example/", path: "/x" })).toBe(false);
  });

  it("keeps a preview path on the preview", () => {
    const ok = (path: string) => MarketingSiteCheckInput.safeParse(
      { preview: "pv_abc1", path }).success;
    expect(ok("/about")).toBe(true);
    expect(ok("//evil.example/")).toBe(false);
    expect(ok("/\\evil.example")).toBe(false);
  });

  it("takes only the settled widths", () => {
    const ok = (w: number[]) => MarketingSiteCheckInput.safeParse(
      { preview: "pv_abc1", widths: w }).success;
    expect(ok([...MARKETING_SITE_WIDTHS])).toBe(true);
    expect(ok([390, 1440])).toBe(true);
    expect(ok([375])).toBe(false);
    expect(ok([500])).toBe(false);
    expect(ok([])).toBe(false);
  });

  it("names the builder and the reviewer as callers", () => {
    expect([...MARKETING_CHECK_CALLERS]).toEqual(["web-developer",
      "quality-reviewer"]);
  });
});

describe("widths on web_capture and site_look", () => {
  it("keeps the old asks whole", () => {
    expect(MarketingWebCaptureInput.safeParse({
      address: "https://site.example/", phoneOnly: true }).success)
      .toBe(true);
    expect(MarketingSiteLookInput.safeParse({
      address: "https://site.example/", view: "mobile" }).success)
      .toBe(true);
  });

  it("takes widths of the eight, not with phoneOnly or a glance", () => {
    const a = "https://site.example/";
    const cap = (x: object) => MarketingWebCaptureInput.safeParse(
      { address: a, ...x }).success;
    expect(cap({ widths: [320, 1920] })).toBe(true);
    expect(cap({ widths: [333] })).toBe(false);
    expect(cap({ widths: [320], phoneOnly: true })).toBe(false);
    expect(cap({ widths: [320], glance: true })).toBe(false);
    expect(MarketingSiteLookInput.safeParse({ address: a, view: "desktop",
      widths: [768] }).success).toBe(true);
    expect(MarketingSiteLookInput.safeParse({ address: a, view: "desktop",
      widths: [100] }).success).toBe(false);
  });
});

describe("site_check film", () => {
  const ok = (film: unknown) => MarketingSiteCheckInput.safeParse(
    { preview: "pv_abc1", film }).success;

  it("takes none, or up to three references", () => {
    expect(ok({})).toBe(true);
    expect(ok({ references: ["https://a.example/"] })).toBe(true);
    const four = Array.from({ length: 4 }, (_, k) =>
      `https://r${k}.example/`);
    expect(ok({ references: four })).toBe(false);
    expect(ok({ references: four.slice(0, 3) })).toBe(true);
    expect(ok({ extra: 1 })).toBe(false);
  });

  it("keeps 24 films a task, 12 seconds and 8 frames", () => {
    expect(MARKETING_FILM_LIMITS).toMatchObject({ perTask: 24,
      seconds: 12, frames: 8 });
  });

  it("describes a film as a webm ref, its stills and the renderer", () => {
    const film = { target: "page", address: "pv_abc1/", width: 1440,
      gpu: true, renderer: "NVIDIA", ref: "evidence/a.webm",
      frames: ["evidence/a1.jpeg"] };
    expect(MarketingSiteCheckFilm.safeParse(film).success).toBe(true);
    expect(MarketingSiteCheckFilm.safeParse({ ...film, gpu: "yes" })
      .success).toBe(false);
    expect(MarketingSiteCheckFilm.safeParse({ ...film,
      ref: "/etc/passwd" }).success).toBe(false);
    const out = MarketingSiteCheckOutput.safeParse({ target: "preview",
      address: "pv_abc1/", lang: "en", widths: [390],
      checks: [{ id: "film-gpu", status: "PASS", evidence: "ok",
        never: [] }], pictures: [], frames: [], films: [film], notes: [] });
    expect(out.success).toBe(true);
  });
});
