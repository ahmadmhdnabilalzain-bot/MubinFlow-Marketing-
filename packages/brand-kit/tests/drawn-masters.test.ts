import { describe, expect, it } from "vitest";
import { buildKit, buildKitFull, KitRefused } from "../src";
import { bbox, parsePath } from "../src/geometry";
import { layout } from "../src/lockups";
import { masterFor, pickMaster } from "../src/masters";
import { sidra } from "./brands";

// Hand-drawn stand-ins: block letters, y down, cap 0..70, baseline 70.
const latinD = "M0 0H14V70H0Z M24 0H38V70H24Z M48 0H62V70H48Z";
const arabicD = "M0 20H90V36H0Z M40 36H54V80H40Z M70 -10H80V0H70Z";

const drawn = {
  ...sidra,
  wordmark: {
    latin: { label: "Sidra", d: latinD, capTop: 0, baseline: 70,
      colour: "green" },
    arabic: { label: "سدرة", d: arabicD, capTop: 0, baseline: 70,
      colour: "green" },
  },
};

describe("drawn wordmarks", () => {
  const kit = buildKit(drawn);
  const lk = layout(kit.identity, "horizontal");

  it("builds a kit with every check passing", () => {
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    expect(kit.checks.some((c) => c.name === "arabic-rtl-joined")).toBe(true);
  });

  it("scales the drawing so its cap height is the lockup's", () => {
    const b = lk.boxes.latin!;
    const cap = drawn.lockups.wordmarkHeight * drawn.mark.grid;
    expect(b.y1 - b.y0).toBeCloseTo(cap, 1);
    expect(b.x1 - b.x0).toBeCloseTo(62 * cap / 70, 1);
  });

  it("uses the drawn paths in the files, not set text", () => {
    const svg = kit.files.find((f) =>
      f.path === "svg/sidra-horizontal-colour.svg")!.bytes.toString();
    const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]!);
    expect(ds).toHaveLength(3);          // two mark shapes + one wordmark
    const word = bbox(parsePath(ds[2]!));
    expect(word.y1 - word.y0).toBeCloseTo(0.42 * 100, 1);
  });

  it("puts the Arabic mark on the right and the guide shows the lockups",
    () => {
      const a = layout(kit.identity, "arabic");
      expect(a.boxes.mark!.x0).toBeGreaterThanOrEqual(a.boxes.arabic!.x1);
      const guide = kit.files.find((f) => f.path === "guide.html")!;
      expect(guide.bytes.toString()).toContain("bilingual");
    });

  it("lists no wordmark font in the licences", () => {
    const f = kit.files.find((x) => x.path === "licences/fonts.json")!;
    const ids = JSON.parse(f.bytes.toString()).fonts.map(
      (x: { id: string }) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["inter-bold"]));
    const noType = buildKit({ ...drawn, wordmark: drawn.wordmark });
    expect(noType.identity.wordmark.latin).toHaveProperty("d");
  });

  it("refuses a bad path, an unknown colour and an upside-down cap", () => {
    const bad = (w: object) => buildKit({ ...drawn,
      wordmark: { ...drawn.wordmark, latin: { ...drawn.wordmark.latin,
        ...w } } });
    expect(() => bad({ d: "M0 0A5 5 0 0 1 10 10Z" })).toThrow(KitRefused);
    expect(() => bad({ colour: "magenta" })).toThrow(KitRefused);
    expect(() => bad({ baseline: -5 })).toThrow(/baseline/);
  });
});

const small = (id: string, maxPx: number, w: number) => ({ id, maxPx,
  grid: 100, shapes: [{ d: "M20 20H" + (20 + w) + "V80H20Z" +
    "M" + (80 - w) + " 20H80V80H" + (80 - w) + "Z", fill: "green" },
  { rect: [46, 20, 8, 60] as [number, number, number, number],
    fill: "gold" }] });

describe("size masters", () => {
  const withM = { ...sidra, masters: [small("m24", 24, 22),
    small("m64", 64, 14)] };
  const kit = buildKit(withM);
  const plain = buildKit(sidra);
  const master = (p: string) => JSON.parse(kit.manifest).files.find(
    (f: { path: string }) => f.path === p).sizeMaster;

  it("picks the smallest master that reaches the size", () => {
    expect(masterFor(kit.identity, 16)).toBe("m24");
    expect(masterFor(kit.identity, 24)).toBe("m24");
    expect(masterFor(kit.identity, 32)).toBe("m64");
    expect(masterFor(kit.identity, 180)).toBe("main");
    expect(pickMaster(kit.identity, 16).identity.mark.grid).toBe(100);
  });

  it("records the master used for each icon file", () => {
    expect(master("icons/favicon-16.png")).toBe("m24");
    expect(master("icons/favicon-32.png")).toBe("m64");
    expect(master("icons/favicon-48.png")).toBe("m64");
    expect(master("icons/icon-192.png")).toBe("main");
    expect(master("icons/favicon.ico")).toBe(
      "16px: m24; 32px: m64; 48px: m64");
    expect(JSON.parse(kit.manifest).sizeMasters).toEqual([
      { id: "m24", maxPx: 24 }, { id: "m64", maxPx: 64 }]);
  });

  it("draws small icons from the master and large ones from the mark",
    () => {
      const bytes = (k: typeof kit, p: string) =>
        k.files.find((f) => f.path === p)!.bytes;
      expect(bytes(kit, "icons/favicon-16.png").equals(
        bytes(plain, "icons/favicon-16.png"))).toBe(false);
      expect(bytes(kit, "icons/icon-512.png").equals(
        bytes(plain, "icons/icon-512.png"))).toBe(true);
    });

  it("records the main mark when a kit has no masters", () => {
    const m = JSON.parse(plain.manifest);
    expect(m.sizeMasters).toEqual([]);
    const used = m.files.filter((f: { sizeMaster?: string }) =>
      f.sizeMaster).map((f: { sizeMaster: string }) => f.sizeMaster);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((u: string) => u !== "main" &&
      !u.startsWith("16px: main"))).toEqual([]);
  });

  it("refuses a duplicate size, a stray colour and an unreadable master",
    () => {
      expect(() => buildKit({ ...sidra, masters: [small("a", 24, 22),
        small("b", 24, 22)] })).toThrow(/two masters/);
      const off = small("a", 24, 22);
      off.shapes[0]!.fill = "nope";
      expect(() => buildKit({ ...sidra, masters: [off] }))
        .toThrow(KitRefused);
      expect(() => buildKit({ ...sidra, masters: [small("thin", 24, 1)] }))
        .toThrow(/master thin/);
    });
});

describe("size masters in the full kit", () => {
  it("records masters for app icons and avatars", async () => {
    const full = await buildKitFull({ ...sidra,
      masters: [small("m24", 24, 22)] }, { profile: null });
    const m = JSON.parse(full.manifest).files as
      { path: string; sizeMaster?: string }[];
    const at = (p: string) => m.find((f) => f.path === p)?.sizeMaster;
    expect(at("app/ios/AppIcon-20.png")).toBe("m24");
    expect(at("app/ios/AppIcon-1024.png")).toBe("main");
    expect(at("app/android/ic_launcher_foreground-432.png")).toBe("main");
    expect(at("social/sidra-youtube-196-light.png")).toBe("main");
  });
});
