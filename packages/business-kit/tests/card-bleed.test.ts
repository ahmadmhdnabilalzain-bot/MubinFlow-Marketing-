// The bleed carries the face's own ground, so a cut that runs slightly
// off never shows a sliver of another colour at the card's edge.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildBusinessKit } from "../src/kit";
import { identity, rawSheet } from "./fixtures";

const DPI = 254;                       // 10 px to the millimetre
const SLUG = 8, W = 90, H = 50;

/** The pixel `x`, `y` millimetres from the trim's top left. */
function pixels(pdf: Buffer): (x: number, y: number) => string {
  const dir = mkdtempSync(join(tmpdir(), "bleed-"));
  try {
    writeFileSync(join(dir, "a.pdf"), pdf);
    execFileSync("pdftoppm", ["-r", String(DPI), "-singlefile",
      join(dir, "a.pdf"), join(dir, "a")]);
    const b = readFileSync(join(dir, "a.ppm"));
    const [head, w, h] = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(
      b.subarray(0, 32).toString("latin1"))!;
    const at = head.length;
    expect(b.length - at).toBe(Number(w) * Number(h) * 3);
    return (x, y) => {
      const i = at + 3 * (Math.round((y + SLUG) * 10) * Number(w)
        + Math.round((x + SLUG) * 10));
      return b.subarray(i, i + 3).toString("hex");
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("the card's bleed in the print files", () => {
  it("is the ground of its own face on every side", async () => {
    const kit = await buildBusinessKit({ identity, sheet: rawSheet });
    const cards = kit.files.filter((f) =>
      /^print\/card-\d+-(front|back)-\w+\.pdf$/.test(f.path));
    expect(cards.length).toBe(2);
    for (const f of cards) {
      const at = pixels(f.bytes);
      for (const [outside, inside] of [
        [[-1.5, H / 2], [1.5, H / 2]], [[W + 1.5, H / 2], [W - 1.5, H / 2]],
        [[W / 2, -1.5], [W / 2, 1.5]], [[W / 2, H + 1.5], [W / 2, H - 1.5]],
      ]) {
        expect(at(outside![0]!, outside![1]!), `${f.path} ${outside}`)
          .toBe(at(inside![0]!, inside![1]!));
      }
    }
  }, 180_000);
});
