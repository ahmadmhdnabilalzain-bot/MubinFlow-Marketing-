import { describe, expect, it } from "vitest";
import { badgeTransform, esc, fitView, ropePath, stillImage, STILL_POSE,
  toScreen } from "./badge";
import { DEFAULT_RIG } from "./rig";

const T = { name: "Layla <Al-Mansoori>", role: "Events lead",
  org: "Marina Hospitality" };
const v = fitView(600, 700, 1.2, DEFAULT_RIG.badgeHalf);

describe("still tier", () => {
  const svg = stillImage(T, 600, 700, 1.2, DEFAULT_RIG.badgeHalf);
  it("is one self-contained SVG with no script or outside link", () => {
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).not.toMatch(/<script|href=|http:\/\/(?!www\.w3)|onload/i);
  });
  it("is posed: the badge is turned and not hanging dead straight", () => {
    expect(STILL_POSE.roll).not.toBe(0);
    expect(svg).toMatch(/rotate\(-?[1-9]/);
  });
  it("escapes the text it prints and labels the image", () => {
    expect(svg).toContain("Layla &lt;Al-Mansoori&gt;");
    expect(svg).toMatch(/aria-label="Layla &lt;Al-Mansoori&gt;, Events lead/);
  });
});

describe("placement", () => {
  it("puts the anchor at top centre and hangs down the screen", () => {
    const a = toScreen(v, 0, 0), b = toScreen(v, 0, -1.2);
    expect(a.x).toBe(300);
    expect(b.y).toBeGreaterThan(a.y);
  });
  it("fits the rope and badge inside the box", () => {
    const low = toScreen(v, 0, -(1.2 + 2 * DEFAULT_RIG.badgeHalf.h));
    expect(low.y).toBeLessThan(700);
  });
  it("turns roll and yaw into a CSS transform", () => {
    const css = badgeTransform({ x: 0, y: -1.6, roll: 0.2, yaw: 0.5 }, v);
    expect(css).toMatch(/rotate\(-0\.200rad\) rotateY\(0\.500rad\)/);
  });
  it("draws the rope as a path from the anchor", () => {
    const d = ropePath([{ x: 0, y: 0 }, { x: 0, y: -0.5 },
      { x: 0, y: -1.2 }], v);
    expect(d.startsWith("M300.0")).toBe(true);
    expect(esc("a&b")).toBe("a&amp;b");
  });
});
