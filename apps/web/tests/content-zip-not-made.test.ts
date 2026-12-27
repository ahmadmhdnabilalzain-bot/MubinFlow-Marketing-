// A package with a piece left out names it, in fixed words: nothing a
// manager wrote is in it.
import { inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { contentZip } from "../src/server/content-zip";

const piece = { date: "2026-12-23", platform: "instagram",
  caption: "Fresh bread.", arabic: false, files: [{ name: "p2.png",
    bytes: Buffer.from("png"), standIn: false }] };

/** Every byte a client can read in the package, unpacked. */
function read(zip: Buffer) {
  const out = [zip.toString("latin1")];
  for (let at = 0; at + 30 <= zip.length
    && zip.readUInt32LE(at) === 0x04034b50;) {
    const size = zip.readUInt32LE(at + 18);
    const from = at + 30 + zip.readUInt16LE(at + 26)
      + zip.readUInt16LE(at + 28);
    const data = zip.subarray(from, from + size);
    out.push((zip.readUInt16LE(at + 8) ? inflateRawSync(data) : data)
      .toString("utf8"));
    at = from + size;
  }
  return out.join("\n");
}

describe("the package and what was not made", () => {
  it("names it in fixed words, and only then", () => {
    const z = contentZip({ paid: true, pieces: [piece], notMade: [
      { day: "2026-12-24", form: "motion",
        reason: "Internal: client is slow to pay" } as never] });
    if (!z.ok) throw new Error(z.reason);
    const all = read(z.zip);
    expect(all).toContain("not-included.txt");
    expect(all).toContain("the video of 2026-12-24");
    expect(all).toContain("You can ask us about it in your chat");
    expect(all).not.toContain("slow to pay");
    const whole = contentZip({ paid: true, pieces: [piece] });
    expect(whole.ok && read(whole.zip).includes("not-included")).toBe(false);
  });
});
