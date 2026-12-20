import { describe, expect, it } from "vitest";
import { MARKETING_MODELS } from "@payroll/marketing-mockup-studio";
import { screenDevices, screenPlan, type ScreenClipSpec } from "../src/index";

const S = (o: Partial<ScreenClipSpec> = {}): ScreenClipSpec => (
  { device: "device", seconds: 5, fps: 30, name: "demo", ...o });

describe("devices that can play a recording", () => {
  it("include a phone, a laptop and a phone in hand", () => {
    const ids = screenDevices(MARKETING_MODELS).map((m) => m.id);
    for (const id of ["device", "laptop", "hand"]) {
      expect(ids).toContain(id);
    }
  });
  it("leave out a card, a bag and a shirt", () => {
    const ids = screenDevices(MARKETING_MODELS).map((m) => m.id);
    expect(ids).not.toContain("credit-card");
    expect(ids).not.toContain("t-shirt");
  });
});

describe("a clip's plan", () => {
  it("takes the pose's numbers and a frame fit for the family", () => {
    const p = screenPlan(S({ pose: "front" }));
    expect(p.settings).toMatchObject({ frame: "9:16", tilt: 0, turn: 0 });
    expect(screenPlan(S({ device: "laptop" })).settings["frame"])
      .toBe("16:9");
  });
  it("lets the settings override pose and frame", () => {
    const p = screenPlan(S({ settings: { frame: "1:1", mood: "night" } }));
    expect(p.settings).toMatchObject({ frame: "1:1", mood: "night" });
  });
  it("defaults: cover, loop, normal speed, full size", () => {
    expect(screenPlan(S())).toMatchObject({ fit: "cover", end: "loop",
      speed: 1, longEdge: 1920 });
  });
  it("refuses a device it does not know or one with no screen", () => {
    expect(() => screenPlan(S({ device: "nope" }))).toThrow(/no device/);
    expect(() => screenPlan(S({ device: "credit-card" })))
      .toThrow(/no screen/);
  });
  it("refuses a pose the device does not offer", () => {
    expect(() => screenPlan(S({ pose: "cover" }))).toThrow(/no pose cover/);
  });
  it("refuses a length, rate, speed or size outside the budget", () => {
    expect(() => screenPlan(S({ seconds: 2 }))).toThrow(/3 to 15/);
    expect(() => screenPlan(S({ seconds: 16 }))).toThrow(/3 to 15/);
    expect(() => screenPlan(S({ fps: 24 as 30 }))).toThrow(/30 or 60/);
    expect(() => screenPlan(S({ speed: 9 }))).toThrow(/speed/);
    expect(() => screenPlan(S({ longEdge: 4000 }))).toThrow(/long edge/);
    expect(() => screenPlan(S({ maxBytes: 99e6 }))).toThrow(/size budget/);
    expect(() => screenPlan(S({ trim: { start: -1 } }))).toThrow(/trim/);
  });
});
