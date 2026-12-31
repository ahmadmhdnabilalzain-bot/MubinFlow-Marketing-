import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  compose, formatNames, formats, postLoop,
  renderPiece,
} from "../src";
import { arabicLine, brand, brandAr } from "./fixtures";
import { seeker } from "./seek";

const dir = mkdtempSync(join(tmpdir(), "post-loop-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A plain test slide: a bright left half so a loop has content. */
function slide(): string {
  const f = join(dir, "slide.png");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "gradients=s=540x540:c0=0x2a6f6b:c1=0xd9c9a3:seed=7:d=1", "-frames:v",
    "1", f]);
  return f;
}

describe("the loop is seamless in time", () => {
  const p = postLoop(brand, { headline: "Fresh roast daily", duration: 4 });
  const at = seeker(p.anims);
  const sels = ["#bg", "#scrim", "#hl", "#pulse", "#rule"];

  it.each(sels)("leaves %s where it started", (s) => {
    const a = at(0)(s);
    const z = at(p.duration)(s);
    expect(z.opacity).toBeCloseTo(a.opacity, 4);
    if (s === "#bg") expect(z.scale).toBeCloseTo(a.scale, 4);
  });

  it("pushes in between, then back", () => {
    expect(at(2)("#bg").scale).toBeGreaterThan(1.05);
    expect(at(1)("#bg").scale).toBeGreaterThan(at(0)("#bg").scale);
  });

  it("shows the headline mid-loop and none at the ends", () => {
    expect(at(2)("#hl").opacity).toBe(1);
    expect(at(0)("#hl").opacity).toBe(0);
    expect(at(0)("#w0").opacity).toBe(0);
    expect(at(2)("#w0").opacity).toBe(1);
    expect(at(p.duration)("#hl").opacity).toBe(0);
  });

  it("needs a headline and a sane length", () => {
    expect(() => postLoop(brand, { headline: "  " })).toThrow(/headline/);
    expect(() => postLoop(brand, { headline: "x", duration: 0 }))
      .toThrow(RangeError);
  });
});

describe("Arabic reveals right to left", () => {
  const p = postLoop(brandAr, { headline: arabicLine, duration: 4 });

  it("sets the piece right to left, first word first", () => {
    expect(p.dir).toBe("rtl");
    const start = (n: number) =>
      p.anims.find((a) => a.sel === `#w${n}`)!.start;
    expect(start(0)).toBeLessThan(start(1));
    expect(compose(p, brandAr, "1:1").html).toContain('class="rtl"');
  });

});

describe("a 4:5 loop (1080x1350)", () => {
  const p = () => postLoop(brand, { headline: "Fresh roast daily",
    accentWords: [1], image: slide(), duration: 3 });
  const mp4 = join(dir, "loop45.mp4");

  it("is a known format of the right size", () => {
    expect(formats["4:5"]).toEqual({ w: 1080, h: 1350 });
    expect(formatNames).toContain("4:5");
    const c = compose(p(), brand, "4:5");
    expect([c.width, c.height]).toEqual([1080, 1350]);
  });

});

