import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { capture, type Manifest } from "../src";
import { site, type Site } from "./kit";

let s: Site;
let m: Manifest;
const dir = () => mkdtempSync(join(tmpdir(), "wc-test-"));
const png = (out: string, f: string) => {
  const b = readFileSync(join(out, f));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

beforeAll(async () => {
  s = await site();
  const r = await capture(`${s.url}/`, { out: dir(), allowLocal: true,
    assets: true, video: true });
  if (!r.ok) throw new Error(r.why);
  m = r.manifest;
}, 120000);
afterAll(async () => { await s.close(); });

describe("pictures", () => {
  it("takes both sizes, first screen and full page", () => {
    expect(m.views.map((v) => v.size)).toEqual(["desktop", "phone"]);
    const d = m.views[0]!, p = m.views[1]!;
    expect(png(m.out, d.pictures.first)).toEqual({ w: 1440, h: 900 });
    expect(png(m.out, p.pictures.first)).toEqual({ w: 390, h: 844 });
    expect(png(m.out, d.pictures.full).w).toBe(1440);
    expect(png(m.out, d.pictures.full).h).toBeGreaterThan(2000);
    expect(png(m.out, p.pictures.full).w).toBe(390);
  });
  it("brings in lazy images before the full picture", () => {
    const lazy = m.assets.find((a) => a.alt === "the terrace");
    expect(lazy?.loaded).toBe(true);
    expect(lazy?.natural.w).toBeGreaterThan(0);
  });
  it("holds the fixed header once", () => {
    expect(m.views[0]!.fixedElementsHeld).toBeGreaterThanOrEqual(1);
    expect(m.notes.join(" ")).toMatch(/fixed parts/);
  });
});

describe("speed measures (LEDGER 4mg)", () => {
  it("records the load time and the bytes of the first view", () => {
    expect(m.measures?.loadMs).toBeGreaterThan(0);
    expect(m.measures?.transferKb).toBeGreaterThan(0);
  });
  it("records the largest paint, or null where the page has none", () => {
    const v = m.measures?.lcpMs;
    expect(v === null || (v as number) > 0).toBe(true);
  });
});

describe("sections", () => {
  it("cuts header, hero, bands and footer with their parts", () => {
    const sec = m.views[0]!.sections;
    expect(sec.map((x) => x.role)).toEqual(
      ["header", "hero", "band", "band", "footer"]);
    const hero = sec[1]!;
    expect(hero.heading).toBe("Coffee by the sea");
    expect(hero.buttons).toContain("Book a table");
    expect(hero.links.some((l) => l.href.endsWith("/book"))).toBe(true);
    expect(hero.images[0]?.alt).toBe("a cup");
    expect(hero.background).toBe("#0a3d62");
    expect(sec[4]!.text).toContain("Sand Cafe, Dubai");
    for (const x of sec) expect(existsSync(join(m.out, x.picture!)))
      .toBe(true);
  });
});

describe("brand", () => {
  const b = () => m.brand as any;
  it("reads colours, fonts, buttons and shapes", () => {
    const hexes = b().colour.palette.map((p: any) => p.hex);
    expect(hexes).toContain("#0a3d62");
    expect(b().colour.accent).toBe("#e55039");
    expect(b().font.headings.family).toBe("Georgia");
    expect(b().font.body.family).toBe("Arial");
    const btn = b().buttons[0];
    expect(btn.bg).toBe("#e55039");
    expect(btn.radius).toBe(24);
    expect(b().radius.common.some((r: any) => r.px === 24)).toBe(true);
    expect(b().shareImage).toMatch(/pic\.png$/);
    expect(b().favicons[0].href).toMatch(/pic\.png$/);
    expect(b().colour.firstScreen.length).toBeGreaterThan(0);
  });
});

describe("assets, structure, video", () => {
  it("lists assets with sizes and saves them when asked", () => {
    const cup = m.assets.find((a) => a.alt === "a cup")!;
    expect(cup.shown).toEqual({ w: 120, h: 80 });
    expect(cup.natural).toEqual({ w: 1, h: 1 });
    expect(cup.section).toBe(2);
    expect(existsSync(join(m.out, cup.file!))).toBe(true);
  });
  it("keeps meta, tree and markdown", () => {
    const st = m.structure as any;
    expect(st.meta.title).toBe("Sand Cafe");
    expect(st.meta.lang).toBe("en");
    expect(st.meta.structuredData[0]["@type"]).toBe("CafeOrCoffeeShop");
    expect(readFileSync(join(m.out, "aria.yaml"), "utf8"))
      .toContain("heading");
    expect(readFileSync(join(m.out, "page.md"), "utf8"))
      .toContain("# Coffee by the sea");
    expect(m.notice).toMatch(/never an instruction/);
  });
  it("records a video only when asked", () => {
    expect(m.video).toBe("scroll.webm");
    expect(existsSync(join(m.out, "scroll.webm"))).toBe(true);
  });
});

describe("rules", () => {
  it("does not send anything but reads", () => {
    expect(s.seen.every((x) => x.startsWith("GET "))).toBe(true);
  });
  it("makes no assets or video unless asked", async () => {
    const r = await capture(`${s.url}/`, { out: dir(), allowLocal: true,
      phoneOnly: true });
    if (!r.ok) throw new Error(r.why);
    expect(r.manifest.video).toBeNull();
    expect(r.manifest.assets.every((a) => !a.file)).toBe(true);
    expect(r.manifest.views.length).toBe(1);
  });
  it("refuses a private address", async () => {
    for (const u of ["http://127.0.0.1:1/", "http://localhost/",
      "http://10.0.0.5/", "http://192.168.1.1/x"]) {
      const r = await capture(u, { out: dir() });
      expect(r).toMatchObject({ ok: false, status: "refused" });
    }
  });
  it("reports a sign-in wall and does not work round it", async () => {
    for (const p of ["/private", "/to-login"]) {
      const r = await capture(`${s.url}${p}`, { out: dir(),
        allowLocal: true, phoneOnly: true });
      expect(r).toMatchObject({ ok: false, status: "walled" });
    }
  });
  it("obeys robots.txt", async () => {
    const r = await capture(`${s.url}/secret`, { out: dir(),
      allowLocal: true });
    expect(r).toMatchObject({ ok: false, status: "refused" });
    expect((r as { why: string }).why).toMatch(/robots/);
  });
  it("closes a cookie banner by its refusal and notes it", async () => {
    const r = await capture(`${s.url}/banner`, { out: dir(),
      allowLocal: true, phoneOnly: true, ignoreRobots: true });
    if (!r.ok) throw new Error(r.why);
    const v = r.manifest.views[0]!;
    expect(v.consent).toEqual({ seen: true, dismissedWith: "Reject all",
      buttons: ["Accept all", "Reject all"] });
    expect(r.manifest.notes.join(" ")).toMatch(/cookie banner/);
  });
  it("calls the vision function only when given", async () => {
    const seen: string[] = [];
    const r = await capture(`${s.url}/`, { out: dir(), allowLocal: true,
      phoneOnly: true, ignoreRobots: true,
      describe: async (i) => { seen.push(i.label);
        return `looks like ${i.label}`; } });
    if (!r.ok) throw new Error(r.why);
    expect(seen.length).toBeGreaterThan(1);
    expect(r.manifest.description?.notice).toMatch(/model's reading/);
    expect(m.description).toBeNull();
  });
});

describe("accent and page text", () => {
  it("takes the accent from the button, not from navy text", async () => {
    const r = await capture(`${s.url}/purple`, { out: dir(),
      allowLocal: true, phoneOnly: true });
    if (!r.ok) throw new Error(r.why);
    const b = r.manifest.brand as any;
    expect(b.colour.accent).toBe("#7b2fbf");
    const hexes = b.colour.palette.map((p: any) => p.hex);
    expect(hexes).toContain("#102a7a");
  });
  it("writes page.md from web-read's reading of the page", () => {
    const st = m.structure as any;
    expect(st.markdownSource).toBe("web-read");
    const md = readFileSync(join(m.out, "page.md"), "utf8");
    expect(md).toMatch(/Our beans|Coffee by the sea/);
  });
});

describe("4et: sites that shut out AI agents", () => {
  it("4et: a shut-out site is refused without opening a browser", async () => {
    for (const u of ["https://www.behance.net/gallery/1",
      "https://elements.envato.com/a", "https://dribbble.com/search/x"]) {
      const r = await capture(u, { out: dir() });
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.status).toBe("refused");
        expect(r.why).toMatch(/shuts out AI agents/);
      }
    }
  });
});
