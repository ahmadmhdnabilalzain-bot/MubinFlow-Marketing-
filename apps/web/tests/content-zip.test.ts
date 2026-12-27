// The content package's zip (LEDGER 4gl): paid first, one folder a
// piece, a schedule any tool can read, and the plain statement that
// the agency does not post.
import { describe, expect, it } from "vitest";
import { inflateRawSync } from "node:zlib";
import { contentZip, HOW_POSTED, type ContentPiece } from
  "../src/server/content-zip";

function read(buf: Buffer): Map<string, string> {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  const out = new Map<string, string>();
  let at = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const method = buf.readUInt16LE(at + 10), size = buf.readUInt32LE(at + 20);
    const n = buf.readUInt16LE(at + 28), local = buf.readUInt32LE(at + 42);
    const name = buf.toString("utf8", at + 46, at + 46 + n);
    const start = local + 30 + buf.readUInt16LE(local + 26)
      + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.set(name, (method === 0 ? raw : inflateRawSync(raw)).toString());
    at += 46 + n + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  return out;
}
const piece = (date: string, platform: string): ContentPiece => ({ date,
  platform, caption: `Fresh "bread", ${date}`,
  files: [{ name: "Reel One.MP4", bytes: new Uint8Array([1, 2, 3]) }] });

describe("the content zip", () => {
  it("is not given before the order is paid", () => {
    expect(contentZip({ paid: false, pieces: [piece("2026-12-20",
      "instagram")] })).toEqual({ ok: false,
      reason: "the order is not paid yet" });
  });
  it("is not given empty", () => {
    expect(contentZip({ paid: true, pieces: [] })).toMatchObject(
      { ok: false });
  });
  it("holds one folder a piece, a schedule and the plain statement", () => {
    const r = contentZip({ paid: true, pieces: [
      piece("2026-12-21", "TikTok"), piece("2026-12-20", "Instagram"),
      piece("2026-12-20", "Instagram")] });
    if (!r.ok) throw new Error(r.reason);
    const z = read(r.zip);
    expect(z.get("README.txt")).toContain("we schedule it");
    expect(z.get("README.txt")).toBe(`${HOW_POSTED}\n`);
    expect([...z.keys()].sort()).toEqual([
      "2026-12-20-instagram-01/caption.txt",
      "2026-12-20-instagram-01/reel-one.mp4",
      "2026-12-20-instagram-02/caption.txt",
      "2026-12-20-instagram-02/reel-one.mp4",
      "2026-12-21-tiktok-01/caption.txt",
      "2026-12-21-tiktok-01/reel-one.mp4", "README.txt", "schedule.csv",
      "usage-guide.txt"]);
    const rows = z.get("schedule.csv")!.trim().split("\n");
    expect(rows[0]).toBe("date,platform,folder,caption,files");
    expect(rows[1]).toContain('"2026-12-20","Instagram"');
    expect(rows[1]).toContain('"Fresh ""bread"", 2026-12-20"');
    expect(rows).toHaveLength(4);
  });
  it("carries both captions and marks stand-ins",
    () => {
      const r = contentZip({ paid: true, pieces: [{ ...piece("2026-12-21",
        "Instagram"), captionAr: "خبز طازج", files: [{ name: "a.png",
        bytes: new Uint8Array([1]), standIn: true }] }] });
      if (!r.ok) throw new Error(r.reason);
      const z = read(r.zip);
      expect(z.get("2026-12-21-instagram-01/caption-ar.txt"))
        .toBe("خبز طازج");
      expect([...z.keys()]).toContain(
        "2026-12-21-instagram-01/a-standin.png");
      expect(z.get("schedule.csv")!.split("\n")[0])
        .toBe("date,platform,folder,caption,caption_ar,files");
      const g = z.get("usage-guide.txt")!;
      expect(g).toContain("How to use your content package");
      // lines of the guide are held, so it has no Arabic half at all
      expect(g).not.toContain("=".repeat(40));
      expect(g).toContain("we schedule it");
      expect(g).not.toMatch(/team member|someone from|our staff/i);
    });
  it("refuses a day that is not a day", () => {
    expect(() => contentZip({ paid: true, pieces: [piece("20/12/2026",
      "x")] })).toThrow(/YYYY-MM-DD/);
  });
});

it("no 4vl: hands out nothing that carries our invoice contact", () => {
  process.env["MARKETING_INVOICE_CONTACT"] = "bills@example.com";
  const piece = (caption: string) => ({ date: "2026-12-24",
    platform: "instagram", caption, files: [] });
  const got = contentZip({ paid: true,
    pieces: [piece("Write to Bills@Example.com")] });
  expect(got).toMatchObject({ ok: false });
  expect(!got.ok && got.reason).toContain("invoice contact");
  expect(contentZip({ paid: true, pieces: [piece("Fresh bread")] }).ok)
    .toBe(true);
  delete process.env["MARKETING_INVOICE_CONTACT"];
});

describe("a piece on file with no day", () => {
  it("is handed over all the same, its folder saying so", () => {
    const got = contentZip({ paid: true, pieces: [{ ...piece("", "x"),
      date: undefined as never }, piece("2026-12-20", "instagram")] });
    expect(got.ok).toBe(true);
    const files = read((got as unknown as { zip: Buffer }).zip);
    expect([...files.keys()]).toContain("undated-x-01/caption.txt");
  });
});
