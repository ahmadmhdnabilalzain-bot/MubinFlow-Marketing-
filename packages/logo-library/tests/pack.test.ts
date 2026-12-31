// The brand packs: every sample brand builds the files its kind holds,
// the files are what they say, and the same brand gives the same bytes.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { MARKETING_LOGOS } from "../src/index";
import { marketingBrandPack, marketingPackZip } from "../src/pack";
import { PACK_BRANDS } from "../src/pack-brands";
import { packLogoList } from "../src/pack-logo";
import { marketingPptx } from "../src/pptx";
import { marketingZip } from "../src/zip";

const pkg = path.resolve(__dirname, "..");
const built = new Map<string, Awaited<ReturnType<typeof marketingBrandPack>>>();
async function pack(id: string) {
  if (!built.has(id)) {
    const b = PACK_BRANDS.find((x) => x.id === id)!;
    built.set(id, await marketingBrandPack(b));
  }
  return built.get(id)!;
}
const ext = (p: { files: { path: string }[] }, e: string) =>
  p.files.filter((f) => f.path.endsWith(e));
const dims = (b: Uint8Array): [number, number] => [
  Buffer.from(b).readUInt32BE(16), Buffer.from(b).readUInt32BE(20)];
const lum = (hex: string): number => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

/** The files of a zip, read back by its central directory. */
function unzip(z: Uint8Array): Map<string, Buffer> {
  const b = Buffer.from(z), out = new Map<string, Buffer>();
  let at = b.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  const n = b.readUInt16LE(at + 10);
  at = b.readUInt32LE(at + 16);
  for (let i = 0; i < n; i++) {
    const method = b.readUInt16LE(at + 10), size = b.readUInt32LE(at + 20);
    const nl = b.readUInt16LE(at + 28), xl = b.readUInt16LE(at + 30);
    const cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.subarray(at + 46, at + 46 + nl).toString("utf8");
    const dl = b.readUInt16LE(off + 26), el = b.readUInt16LE(off + 28);
    const body = b.subarray(off + 30 + dl + el, off + 30 + dl + el + size);
    out.set(name, method === 8 ? inflateRawSync(body) : Buffer.from(body));
    at += 46 + nl + xl + cl;
  }
  return out;
}

/** A plain well-formedness check: tags balance, one root. */
function wellFormed(xml: string): boolean {
  const stack: string[] = [];
  const re =
    /<(\/?)([A-Za-z_][\w:.-]*)[^>]*?(\/?)>|<\?[^>]*\?>|<!--[\s\S]*?-->/g;
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    if (m[2] === undefined) continue;
    if (m[3]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0;
}

describe("the brands", () => {
  it("are ten, one for each brand-pack row, with real marks", () => {
    const rows = JSON.parse(readFileSync(path.join(pkg,
      "../../org/horizonx-catalogue/b.json"), "utf8")) as { url: string |
      string[]; gap?: { unit: string }; ours?: string[] }[];
    const slugs = rows.filter((r) => r.gap?.unit === "brand-pack"
      || (r.ours ?? []).some((x) => x.startsWith("packages/logo-library")))
      .map((r) => (Array.isArray(r.url) ? r.url.join("") : r.url)
        .split("/").pop()!).sort();
    expect(slugs.length).toBe(10);
    expect(PACK_BRANDS.flatMap((b) => b.rows).sort()).toEqual(slugs);
    const ids = new Set(MARKETING_LOGOS.map((l) => l.id));
    for (const b of PACK_BRANDS) {
      for (const m of [b.mark, ...(b.marks ?? [])]) {
        expect(ids.has(m), `${b.id}: ${m}`).toBe(true);
      }
      expect(contrast(b.palette.ink, b.palette.ground), b.id)
        .toBeGreaterThan(7);
    }
  });
  it("hold the logos each pack says, none twice", () => {
    for (const b of PACK_BRANDS) {
      const list = packLogoList(b);
      expect(list.length, b.id).toBe(b.logos);
      expect(new Set(list.map((x) => x.join("/"))).size, b.id)
        .toBe(b.logos);
    }
  });
});

describe("a suite", () => {
  it("holds six logos, five slides, pdf, pptx, board, guide and notes",
    async () => {
      const p = await pack("noorla-skincare");
      expect(ext(p, ".svg").length).toBe(6);
      expect(p.files.filter((f) => /^slides\/\d+\.png$/.test(f.path)).length)
        .toBe(5);
      for (const f of ["presentation.pdf", "presentation.pptx",
        "applications-board.png", "brand-guide.pdf", "notes.md",
        "README.md"]) {
        expect(p.files.some((x) => x.path === f), f).toBe(true);
      }
    });
  it("draws 1920 by 1080 slides and a 2400 by 1350 board", async () => {
    const p = await pack("noorla-skincare");
    for (const f of p.files.filter((x) => /^slides\/.*\.png$/.test(x.path))) {
      expect(dims(f.data), f.path).toEqual([1920, 1080]);
    }
    expect(dims(p.files.find((f) => f.path === "applications-board.png")!
      .data)).toEqual([2400, 1350]);
  });
  it("makes a pdf whose pages are the slides", async () => {
    const p = await pack("noorla-skincare");
    const pdf = await PDFDocument.load(p.files.find((f) =>
      f.path === "presentation.pdf")!.data);
    expect(pdf.getPageCount()).toBe(5);
    expect(pdf.getPage(0).getWidth()).toBe(1440);
  });
  it("makes a pptx that is a zip of well-formed parts, one slide each",
    async () => {
      const p = await pack("noorla-skincare");
      const z = unzip(p.files.find((f) => f.path === "presentation.pptx")!
        .data);
      for (const n of ["[Content_Types].xml", "ppt/presentation.xml",
        "ppt/slides/slide5.xml", "ppt/media/image5.png"]) {
        expect(z.has(n), n).toBe(true);
      }
      for (const [n, d] of z) {
        if (/\.(xml|rels)$/.test(n)) expect(wellFormed(d.toString("utf8")), n)
          .toBe(true);
      }
      expect(z.get("ppt/slides/slide1.xml")!.toString()).toContain("descr=");
    });
});

describe("a series", () => {
  it("holds its logos as svg and as png, four slides and an overview",
    async () => {
      const p = await pack("crumb-hearth");
      expect(ext(p, ".svg").length).toBe(30);
      expect(p.files.filter((f) => /^logos\/.*\.png$/.test(f.path)).length)
        .toBe(30);
      expect(p.files.filter((f) => /^slides\/.*\.png$/.test(f.path)).length)
        .toBe(4);
      expect(p.files.some((f) => f.path === "overview-board.png")).toBe(true);
      expect(p.files.some((f) => f.path === "presentation.pdf")).toBe(false);
    });
  it("gives the single-mark pack seven logos", async () => {
    const p = await pack("verdant-daily");
    expect(ext(p, ".svg").length).toBe(7);
  });
  it("puts a ground in a reversed file so it can be seen", async () => {
    const p = await pack("crumb-hearth");
    const f = p.files.find((x) => /-reverse\.svg$/.test(x.path))!;
    expect(Buffer.from(f.data).toString()).toContain("<rect width=");
  });
});

describe("a deck", () => {
  it("holds six png and six webp slides, pdf, pptx, two overviews",
    async () => {
      const p = await pack("paylume-fintech");
      expect(p.files.filter((f) => /^slides\/.*\.png$/.test(f.path)).length)
        .toBe(6);
      const webp = p.files.filter((f) => /\.webp$/.test(f.path));
      expect(webp.length).toBe(6);
      const head = Buffer.from(webp[0]!.data).subarray(0, 12).toString(
        "latin1");
      expect(head.startsWith("RIFF") && head.endsWith("WEBP")).toBe(true);
      expect(dims(p.files.find((f) => f.path === "overview-4x3.png")!.data))
        .toEqual([2048, 1536]);
      expect(dims(p.files.find((f) => f.path === "overview-16x9.png")!.data))
        .toEqual([1920, 1080]);
      for (const f of ["presentation.pdf", "presentation.pptx",
        "overview-sheet.png", "usage-guide.pdf"]) {
        expect(p.files.some((x) => x.path === f), f).toBe(true);
      }
    });
});

describe("the files", () => {
  it("are listed in the manifest with their real hashes", async () => {
    const p = await pack("noorla-skincare");
    expect(p.manifest.files.length).toBe(p.files.length);
    for (const f of p.files) {
      const m = p.manifest.files.find((x) => x.path === f.path)!;
      expect(m.sha256).toBe(createHash("sha256").update(f.data).digest("hex"));
      expect(m.bytes).toBe(f.data.length);
    }
  });
  it("give the same bytes the second time", async () => {
    const a = await pack("noorla-skincare");
    const b = await marketingBrandPack(PACK_BRANDS[0]!);
    expect(b.manifest).toEqual(a.manifest);
  });
  it("zip and unzip back to the same files, manifest included", async () => {
    const p = await pack("noorla-skincare");
    const z = unzip(marketingPackZip(p));
    expect(z.size).toBe(p.files.length + 1);
    for (const f of p.files) {
      expect(Buffer.compare(z.get(f.path)!, Buffer.from(f.data)), f.path)
        .toBe(0);
    }
    expect(JSON.parse(z.get("manifest.json")!.toString()).id)
      .toBe("noorla-skincare");
  });
  it("name no photograph and make no claim of approval", async () => {
    const p = await pack("noorla-skincare");
    const text = ["README.md", "notes.md"].map((n) => Buffer.from(p.files
      .find((f) => f.path === n)!.data).toString()).join("\n");
    expect(text).not.toMatch(/certified|approved by|compliant|regulator/i);
    expect(text).toContain("no photograph");
  });
  it("refuse a pptx of no slides; an empty zip is just its end", () => {
    expect(() => marketingPptx([])).toThrow(/at least one slide/);
    expect(marketingZip([]).length).toBe(22);
  });
});
