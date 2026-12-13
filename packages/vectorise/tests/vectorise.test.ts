import { createCanvas } from "@napi-rs/canvas";
import { describe, expect, it } from "vitest";
import { countNodes, parsePath, simplifySvg, vectorise } from "../src/index";

type Draw = (g: ReturnType<ReturnType<typeof createCanvas>["getContext"]>)
  => void;

function png(w: number, h: number, draw: Draw): Buffer {
  const c = createCanvas(w, h);
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#000000";
  draw(g);
  return c.toBuffer("image/png");
}

const disc = png(120, 120, (g) => {
  g.beginPath(); g.arc(60, 60, 40, 0, Math.PI * 2); g.fill();
});
// Drawn a touch crooked, as a hand would: 1 degree off the axes.
const box = png(160, 160, (g) => {
  g.translate(80, 80); g.rotate(Math.PI / 180);
  g.fillRect(-50, -35, 100, 70);
});

describe("vectorise (fixture images)", () => {
  it("turns a drawn disc into one circle of the right size", () => {
    const { svg, report } = vectorise(disc);
    expect(report.circles).toBe(1);
    expect(svg).toMatch(/<circle/);
    const r = Number(/r="([\d.]+)"/.exec(svg)![1]);
    expect(r).toBeGreaterThan(39);
    expect(r).toBeLessThan(41);
    expect(report.nodesAfter).toBe(4);
  });

  it("turns a drawn box into four straight corners", () => {
    const { svg, report } = vectorise(box);
    expect(svg).not.toMatch(/C/);
    expect(report.nodesAfter).toBeLessThanOrEqual(5);
    expect(report.snapped).toBeGreaterThan(0);
    const [sub] = parsePath(/d="([^"]+)"/.exec(svg)![1]!);
    const xs = new Set([sub!.start.x, ...sub!.segs.map((s) => s.p.x)]);
    const ys = new Set([sub!.start.y, ...sub!.segs.map((s) => s.p.y)]);
    expect(xs.size).toBeLessThanOrEqual(2);
    expect(ys.size).toBeLessThanOrEqual(2);
  });

  it("reports node counts and the use note", () => {
    const { report } = vectorise(box);
    expect(report.nodesBefore).toBeGreaterThanOrEqual(report.nodesAfter);
    expect(report.nodesAfter).toBeGreaterThan(0);
    expect(report.use).toMatch(/not a final mark/);
  });

  it("keeps a free curve as curves", () => {
    const wave = png(160, 100, (g) => {
      g.lineWidth = 8; g.strokeStyle = "#000";
      g.beginPath(); g.moveTo(10, 50);
      g.bezierCurveTo(50, -10, 100, 110, 150, 50); g.stroke();
    });
    const { svg, report } = vectorise(wave);
    expect(svg).toMatch(/C/);
    expect(report.circles).toBe(0);
  });

  it("traces two flat colours as a texture", () => {
    const two = createCanvas(100, 100);
    const g = two.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 100, 100);
    g.fillStyle = "#cc2222"; g.fillRect(10, 10, 40, 40);
    g.fillStyle = "#2244cc"; g.fillRect(55, 55, 35, 35);
    const { svg } = vectorise(two.toBuffer("image/png"),
      { kind: "texture" });
    expect(svg).toMatch(/fill="#cc2222"/i);
    expect(svg).toMatch(/fill="#2244cc"/i);
  });
});

describe("simplifySvg (hand-made paths)", () => {
  const wrap = (d: string, extra = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50">`
    + `<path d="${d}" fill="#111111" ${extra}/></svg>`;

  it("snaps a line 1 degree off horizontal onto the axis", () => {
    const { svg, report } = simplifySvg(
      wrap("M0 0 L40 0.6 L40 30 L0 30 Z"));
    expect(report.snapped).toBeGreaterThan(0);
    expect(svg).toMatch(/L40 0/);
  });

  it("drops a node that sits on a straight run", () => {
    const { report } = simplifySvg(wrap("M0 0 L20 0 L40 0 L40 30 L0 30 Z"));
    expect(report.merged).toBe(1);
    expect(report.nodesBefore).toBe(5);
    expect(report.nodesAfter).toBe(4);
  });

  it("turns a flat cubic into a line", () => {
    const { report } = simplifySvg(
      wrap("M0 0 C10 0.1 30 0.1 40 0 L40 30 L0 30 Z"));
    expect(report.straightened).toBe(1);
  });

  it("applies a translate before it measures", () => {
    const { svg } = simplifySvg(
      wrap("M0 0 L10 0 L10 10 L0 10 Z", 'transform="translate(5,7)"'));
    expect(svg).toMatch(/M5 7/);
  });

  it("does not turn an arc into a circle", () => {
    const d = "M0 0 C10 -8 30 -8 40 0 L20 10 Z";
    expect(simplifySvg(wrap(d)).report.circles).toBe(0);
  });

  it("counts a circle as four nodes", () => {
    expect(countNodes(
      '<svg><circle cx="5" cy="5" r="3"/><path d="M0 0L9 0L9 9Z"/></svg>'))
      .toBe(7);
  });
});

describe("vectoriseForKit", () => {
  it("passes the result through vector-kit's clean-up", async () => {
    const { vectoriseForKit } = await import("../src/kit");
    const { svg, report } = vectoriseForKit(disc);
    expect(svg).toMatch(/<svg/);
    expect(report.circles).toBe(1);
  });
});
