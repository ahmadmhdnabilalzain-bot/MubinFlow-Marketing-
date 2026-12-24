// Review of the film code: a composition is a film, 1080p or 720p (5ay).
import { describe, expect, it } from "vitest";
import { canvasSchema } from "../src/schema";

const canvas = (width: number, height: number, frames = 90) =>
  canvasSchema.safeParse({ width, height, fps: 30, frames });

describe("a composition's canvas", () => {
  it("takes no film above 1080p", () => {
    for (const [w, h] of [[3840, 2160], [2160, 3840], [2560, 1440]]) {
      const r = canvas(w!, h!);
      expect(r.success).toBe(false);
      expect(r.error?.issues[0]?.message).toMatch(/1080p or 720p/);
    }
    expect(canvas(1920, 1080).success).toBe(true);
    expect(canvas(1080, 1920).success).toBe(true);
  });
  it("leaves a single still at the size it needs", () => {
    expect(canvas(2160, 2160, 1).success).toBe(true);
  });
});
