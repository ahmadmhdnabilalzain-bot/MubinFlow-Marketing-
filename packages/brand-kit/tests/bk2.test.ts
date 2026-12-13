import { describe, expect, it } from "vitest";
import { buildKit, KitRefused } from "../src";
import { bbox, parsePath } from "../src/geometry";
import { masterFor, pickMaster, pickVector } from "../src/masters";
import { sidra } from "./brands";
import { fullKit, plainKit } from "./once";

const small = (id: string, maxPx: number, extra: object = {}) => ({
  id, maxPx, grid: 100, shapes: [
    { d: "M20 20H42V80H20Z M58 20H80V80H58Z", fill: "green" },
    { rect: [46, 20, 8, 60] as [number, number, number, number],
      fill: "gold" }], ...extra });

const served = { ...sidra, masters: [
  small("m16", 16, { serves: [16, 32, 48], vector: true }),
  small("m24", 24, { serves: [24, 72] })] };

describe("serves", () => {
  const id = buildKit(served).identity;
  it("uses the listed master, else the size rule", () => {
    expect(masterFor(id, 32)).toBe("m16");     // listed, though 32 > maxPx
    expect(masterFor(id, 48)).toBe("m16");
    expect(masterFor(id, 24)).toBe("m24");
    expect(masterFor(id, 72)).toBe("m24");
    expect(masterFor(id, 20)).toBe("m24");     // unlisted: smallest maxPx
    expect(masterFor(id, 180)).toBe("main");
    expect(pickMaster(id, 32).master).toBe("m16");
  });
  it("records it in the manifest", () => {
    const m = JSON.parse(buildKit(served).manifest);
    const f = (p: string) => m.files.find(
      (x: { path: string }) => x.path === p).sizeMaster;
    expect(f("icons/favicon-32.png")).toBe("m16");
    expect(f("icons/favicon-48.png")).toBe("m16");
    expect(f("icons/favicon.ico")).toBe("16px: m16; 32px: m16; 48px: m16");
  });
  it("refuses two masters listing the same size", () => {
    const dup = { ...sidra, masters: [small("a", 16, { serves: [32] }),
      small("b", 24, { serves: [32, 40] })] };
    expect(() => buildKit(dup)).toThrow(/both serve 32/);
  });
});

describe("vector masters", () => {
  // the plain kit is built here on its own, so no test pays for two builds
  it("builds the plain kit the others compare with", async () => {
    expect((await plainKit()).checks.filter((c) => !c.ok)).toEqual([]);
  });
  it("picks a vector master only when flagged and chosen by size", () => {
    const id = buildKit(served).identity;
    expect(pickVector(id, [16, 32, 48]).master).toBe("m16");
    expect(pickVector(id, [432]).master).toBe("main");
    const flat = { ...id, masters: id.masters!.map(
      (m) => ({ ...m, vector: false })) };
    expect(pickVector(flat, [16]).master).toBe("main");
  });
  it("draws the SVG favicon and icon SVG layers from it", async () => {
    const vec = { ...sidra, masters: [small("v", 16,
      { serves: [16, 432, 1024], vector: true })] };
    const kit = await fullKit("vec", vec);
    const plain = await plainKit();
    const get = (k: typeof kit, p: string) => k.files.find(
      (f) => f.path === p)!;
    const m = JSON.parse(kit.manifest).files;
    for (const p of ["icons/favicon.svg",
      "app/android/ic_launcher_foreground.svg",
      "app/android/ic_launcher_monochrome.svg",
      "app/ios/icon-composer/foreground.svg"]) {
      expect(m.find((f: { path: string }) => f.path === p).sizeMaster)
        .toBe("v");
      expect(get(kit, p).bytes.equals(get(plain, p).bytes)).toBe(false);
    }
    expect(m.find((f: { path: string }) =>
      f.path === "app/android/ic_launcher_background.svg").sizeMaster)
      .toBe("main");
  });
  it("leaves the SVG alone when the master is not vector", async () => {
    const nv = { ...sidra, masters: [small("v", 16, { serves: [16] })] };
    const kit = await fullKit("nv", nv);
    const plain = await plainKit();
    const b = (k: typeof kit) => k.files.find(
      (f) => f.path === "icons/favicon.svg")!.bytes;
    expect(b(kit).equals(b(plain))).toBe(true);
  });
});

describe("optional type", () => {
  const { type: _t, ...rest } = sidra;
  void _t;
  const kit = buildKit(rest);
  const file = (p: string) => kit.files.find((f) => f.path === p);
  it("builds and says the type is not chosen", () => {
    expect(JSON.parse(file("type.json")!.bytes.toString()).note)
      .toBe("interface type not chosen yet");
    expect(file("tokens.css")!.bytes.toString())
      .toContain("interface type not chosen yet");
    expect(file("tokens.css")!.bytes.toString()).not.toContain("--font-");
    expect(file("guide.html")!.bytes.toString())
      .toContain("Interface type not chosen yet");
    expect(JSON.parse(file("tokens.json")!.bytes.toString()).font)
      .toEqual({});
  });
  it("lists no interface font licence for the type", () => {
    const drawn = { ...rest, wordmark: {
      latin: { label: "S", d: "M0 0H14V70H0Z", capTop: 0, baseline: 70,
        colour: "green" } } };
    const k = buildKit(drawn);
    expect(JSON.parse(k.files.find(
      (f) => f.path === "licences/fonts.json")!.bytes.toString()).fonts)
      .toEqual([]);
    expect(k.files.some((f) => f.path.startsWith("licences/OFL"))).toBe(false);
  });
});

describe("arcs", () => {
  it("converts a quarter arc to one cubic ending on the point", () => {
    const c = parsePath("M0 0A10 10 0 0 1 10 10");
    expect(c.map((x) => x.t)).toEqual(["M", "C"]);
    const e = c[1]!;
    if (e.t !== "C") throw new Error("not a curve");
    expect([e.x, e.y]).toEqual([10, 10]);
    expect(e.x1).toBeCloseTo(5.5228, 3);
    expect(e.y1).toBeCloseTo(0, 6);
  });
  it("makes a circle from two arcs, with the right bounds", () => {
    const b = bbox(parsePath("M0 5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"));
    expect([b.x0, b.y0, b.x1, b.y1].map((n) => Math.round(n * 1000) / 1000))
      .toEqual([0, 0, 10, 10]);
  });
  it("reads glued flags, relative arcs and scales small radii", () => {
    const a = parsePath("M0 0a5 5 0 01 10 0");
    const b = parsePath("M0 0A5 5 0 0 1 10 0");
    expect(a).toEqual(b);
    const bx = bbox(parsePath("M0 0A1 1 0 0 1 10 0"));
    expect(bx.x1).toBeCloseTo(10, 6);
    expect(bx.y1 - bx.y0).toBeCloseTo(5, 3);   // a half circle, r 5
  });
  it("honours the sweep and large-arc flags", () => {
    const up = bbox(parsePath("M0 0A10 10 0 0 1 10 -10"));
    const dn = bbox(parsePath("M0 0A10 10 0 0 0 10 -10"));
    expect(up.x0).toBeCloseTo(0, 3); expect(up.y0).toBeCloseTo(-10, 3);
    expect(up.x1).toBeCloseTo(10 , 3);
    expect(dn.x0).toBeCloseTo(0, 3);
    expect(dn.y1).toBeCloseTo(0, 3);
    const big = bbox(parsePath("M0 0A10 10 0 1 1 10 -10"));
    expect(big.x1 - big.x0).toBeGreaterThan(10);
  });
  it("refuses an arc with missing arguments", () => {
    expect(() => parsePath("M0 0A5 5 0 0")).toThrow(/bad path/);
  });
  it("lets a drawn wordmark use arcs", () => {
    const d = "M0 0H14V70H0Z M30 35a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z";
    const { type: _t, ...rest } = sidra;
    void _t;
    const k = buildKit({ ...rest, wordmark: { latin: { label: "S", d,
      capTop: 0, baseline: 70, colour: "green" } } });
    expect(k.checks.every((c) => c.ok)).toBe(true);
  });
  it("still refuses a kit with a bad path", () => {
    const { type: _t, ...rest } = sidra;
    void _t;
    expect(() => buildKit({ ...rest, wordmark: { latin: { label: "S",
      d: "M0 0A5 5", capTop: 0, baseline: 70, colour: "green" } } }))
      .toThrow(KitRefused);
  });
});
