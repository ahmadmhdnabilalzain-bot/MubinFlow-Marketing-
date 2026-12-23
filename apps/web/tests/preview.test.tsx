import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createCanvas } from "@napi-rs/canvas";
import { describe, expect, it, vi } from "vitest";
import {
  PREVIEW_LINK_MAX_SECONDS, signPreviewLink, verifyPreviewLink,
} from "../src/lib/preview-link";
import {
  TILE_COLS, TILE_ROWS, layoutOf, tileOf,
} from "../src/server/preview-tiles";
import { readPreview } from "../src/server/preview-files";
import {
  PreviewViewer, blockSave,
} from "../src/components/client/preview-viewer";

const KEY = "test-key";
const NOW = 1_800_000_000_000;

describe("the signed link of the viewer", () => {
  it("is valid for its job, for a few minutes", () => {
    const t = signPreviewLink(KEY, "C-0042-J007", NOW);
    expect(verifyPreviewLink(KEY, "C-0042-J007", t, NOW + 60_000)).toBe(true);
  });
  it("expires within minutes", () => {
    const t = signPreviewLink(KEY, "C-0042-J007", NOW, 99_999);
    const edge = PREVIEW_LINK_MAX_SECONDS * 1000;
    expect(verifyPreviewLink(KEY, "C-0042-J007", t, NOW + edge - 1000))
      .toBe(true);
    expect(verifyPreviewLink(KEY, "C-0042-J007", t, NOW + edge + 1000))
      .toBe(false);
  });
  it("is refused for another job, another key or a changed token", () => {
    const t = signPreviewLink(KEY, "C-0042-J007", NOW);
    expect(verifyPreviewLink(KEY, "C-0042-J008", t, NOW)).toBe(false);
    expect(verifyPreviewLink("other", "C-0042-J007", t, NOW)).toBe(false);
    const [exp, sig] = t.split(".");
    expect(verifyPreviewLink(KEY, "C-0042-J007",
      `${Number(exp) + 1}.${sig}`, NOW)).toBe(false);
    for (const bad of ["", "x", "1.2.3", "abc.def"]) {
      expect(verifyPreviewLink(KEY, "C-0042-J007", bad, NOW)).toBe(false);
    }
  });
  it("refuses a missing key and a job that is not a number", () => {
    expect(() => signPreviewLink("", "C-1", NOW)).toThrow();
    expect(() => signPreviewLink(KEY, "../x", NOW)).toThrow();
    expect(verifyPreviewLink(KEY, "../x", "1.2", NOW)).toBe(false);
  });
});

function sample(): Buffer {
  const cv = createCanvas(160, 90);
  const ctx = cv.getContext("2d");
  // every cell its own shade, so no two honest tiles can be alike
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = `hsl(${i * 30}, 70%, ${30 + i * 3}%)`;
    ctx.fillRect((i % 4) * 40, Math.floor(i / 4) * 30, 40, 30);
  }
  return cv.toBuffer("image/jpeg", 80);
}

describe("the tiles", () => {
  it("cut the picture in pieces, none of them the whole", async () => {
    const jpeg = sample();
    const l = await layoutOf(jpeg);
    expect([l.width, l.height]).toEqual([160, 90]);
    const cut = new Set<string>();
    for (let i = 0; i < TILE_COLS * TILE_ROWS; i++) {
      const t = await tileOf(jpeg, i);
      expect(t).not.toBeNull();
      expect(t!.equals(jpeg)).toBe(false);
      expect(t!.length).toBeLessThan(jpeg.length);
      cut.add(t!.toString("base64"));
    }
    expect(cut.size).toBe(TILE_COLS * TILE_ROWS);
  });
  it("refuse a tile out of range", async () => {
    for (const i of [-1, 12, 1.5, Number.NaN]) {
      expect(await tileOf(sample(), i)).toBeNull();
    }
  });
});

describe("the preview file", () => {
  it("is read for a valid client and job only", async () => {
    expect(await readPreview("/nonexistent", "../etc", "C-1")).toBeNull();
    expect(await readPreview("/nonexistent", "acme", "../x")).toBeNull();
    expect(await readPreview("/nonexistent", "acme", "C-1")).toBeNull();
  });
});

describe("the viewer", () => {
  const html = renderToStaticMarkup(<PreviewViewer tileUrl="/t" token="SECRET"
    width={1600} height={900} cols={4} rows={3} label="Preview" />);
  it("draws on a canvas: no image element, no address of the file", () => {
    expect(html).toContain("<canvas");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<a ");
    expect(html).not.toMatch(/(src|href)=/);
    expect(html).not.toContain("SECRET");
    expect(html).toContain("user-select:none");
  });
  it("blocks right-click and drag-save", () => {
    const stop = vi.fn();
    blockSave({ preventDefault: stop });
    expect(stop).toHaveBeenCalledOnce();
    expect(html).toContain('draggable="false"');
    const src = readFileSync(new URL(
      "../src/components/client/preview-viewer.tsx", import.meta.url), "utf8");
    expect(src.match(/onContextMenu=\{blockSave\}/g)).toHaveLength(2);
    expect(src.match(/onDragStart=\{blockSave\}/g)).toHaveLength(2);
  });
});
