// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { checkSpec } from "../src";

const spec = (width: number) => ({ width, fps: 24, format: "mp4" as const,
  shots: [{ look: "look-0", seconds: 2 }] });

describe("a scene sequence", () => {
  it("refuses a 4K film", () => {
    const r = checkSpec(spec(3840) as never);
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).toMatch(/1080p or 720p/);
    expect(checkSpec(spec(1920) as never).ok).toBe(true);
  });
});
