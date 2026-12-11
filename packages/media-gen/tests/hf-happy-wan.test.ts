// Happy Wan's typed request: stand-in inputs only, nothing is sent.
import { describe, expect, it } from "vitest";
import { planHappyWan } from "../src/hf-happy-wan";

const U = "https://files.example/a";
const base = { model: "happy_wan", prompt: "a loaf on a bench" };
const bad = (r: ReturnType<typeof planHappyWan>) =>
  r.ok ? "" : r.message;

describe("happy wan request", () => {
  it("fills the connector's defaults and a floor price", () => {
    const r = planHappyWan(base);
    expect(r).toMatchObject({ ok: true, floorMicros: 250_000 });
    if (r.ok) expect(r.request.params).toEqual({ mode: "generate",
      duration: 5, resolution: "720p", aspect_ratio: "auto",
      generate_audio: true });
  });
  it("prices Prime at its own floor", () => {
    expect(planHappyWan({ ...base, model: "happy_wan_prime",
      duration: 10 })).toMatchObject({ floorMicros: 680_000 });
  });
  it("refuses a length outside 2 to 45 or a fraction", () => {
    expect(bad(planHappyWan({ ...base, duration: 46 }))).toMatch(/happy/);
    expect(bad(planHappyWan({ ...base, duration: 1 }))).toMatch(/happy/);
    expect(bad(planHappyWan({ ...base, duration: 2.5 }))).toMatch(/happy/);
  });
  it("refuses a frame beside references", () => {
    expect(bad(planHappyWan({ ...base, startImage: U,
      imageReferences: [U] }))).toMatch(/first frame/);
    expect(bad(planHappyWan({ ...base, endImage: U,
      imageReferences: [U] }))).toMatch(/last frame/);
  });
  it("allows a last frame alone", () => {
    const r = planHappyWan({ ...base, endImage: U });
    expect(r.ok && r.request.medias).toEqual([
      { role: "end_image", url: U }]);
  });
  it("holds reference films to 45 seconds in all", () => {
    const v = (seconds: number) => ({ url: U, seconds });
    expect(bad(planHappyWan({ ...base,
      videoReferences: [v(30), v(20)] }))).toMatch(/45/);
  });
  it("needs exactly one film to edit and one to extend", () => {
    const m = { ...base, mode: "video_edit" };
    expect(bad(planHappyWan(m))).toMatch(/exactly one/);
    const e = planHappyWan({ ...m, videoReferences: [{ url: U,
      seconds: 8 }] });
    expect(e).toMatchObject({ ok: true, floorMicros: 400_000 });
    expect(bad(planHappyWan({ ...base, mode: "video_extend" })))
      .toMatch(/film to continue/);
  });
  it("holds audio clips to 2 to 45 seconds and needs sound on", () => {
    expect(bad(planHappyWan({ ...base, audioReferences: [{ url: U,
      seconds: 1 }] }))).toMatch(/happy/);
    expect(bad(planHappyWan({ ...base, generateAudio: false,
      audioReferences: [{ url: U, seconds: 5 }] }))).toMatch(/sound/);
  });
  it("refuses a non-secure address", () => {
    expect(planHappyWan({ ...base, startImage: "http://x.example/a" }).ok)
      .toBe(false);
  });
});
