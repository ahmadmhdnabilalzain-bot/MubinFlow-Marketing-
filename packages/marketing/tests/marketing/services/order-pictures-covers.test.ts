// A cover lands where the looker saw the name: boxes are in the pixels
// of the picture shown, whatever size is filed.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingPrint } from "../../../src/marketing";
import { CLIENT, picture, rig, YES } from "./order-pictures-rig";

const dir = mkdtempSync(join(tmpdir(), "op-cov-"));

/** The red channel at one pixel of a filed picture. */
async function red(t: Awaited<ReturnType<typeof rig>>, x: number,
  y: number) {
  const [m] = await t.filed();
  const file = join(dir, "filed.png");
  const r = await t.r.ports.files.readToFile(CLIENT, m!.ref, file);
  if (!r.ok) throw new Error(r.message);
  writeFileSync(join(dir, "px"), execFileSync("ffmpeg", ["-v", "error",
    "-i", file, "-vf", `crop=2:2:${x}:${y}`, "-f", "rawvideo",
    "-pix_fmt", "rgb24", "-"]));
  return readFileSync(join(dir, "px"))[0]!;
}

describe("covers", () => {
  it("scales a box on a picture shrunk to be shown", async () => {
    const t = await rig();
    const bytes = picture("big.png", "testsrc", "3136x1000");
    await t.asked("picture", marketingPrint(bytes));
    await t.said(YES, "yes");
    const file = await t.upload(bytes);
    const v = await t.call({ do: "upload", file, name: "big",
      shows: "a wide screen",
      names: [{ x: 100, y: 100, w: 100, h: 50 }] });
    expect(v.output.status, JSON.stringify(v)).toBe("filed");
    // grey (128) where shown-pixel 100..200 falls on the full picture
    expect(await red(t, 205, 205)).toBeGreaterThan(110);
    expect(await red(t, 205, 205)).toBeLessThan(145);
    expect(await red(t, 395, 295)).toBeGreaterThan(110);
    expect(await red(t, 395, 295)).toBeLessThan(145);
  });
});
