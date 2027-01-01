// A logo file's own colours, read by code: no model, no cost (4lu).
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { logoColours } from "../src/colours";

const enc = (s: string) => new TextEncoder().encode(s);
const svg = (body: string) => enc('<svg xmlns="http://www.w3.org/2000/'
  + `svg" viewBox="0 0 40 10" width="400" height="100">${body}</svg>`);
const TWO = svg('<rect width="20" height="10" fill="#0E3A53"/>'
  + '<rect x="20" width="20" height="10" fill="#C9A227"/>');

describe("the colours of a logo file", () => {
  it("reads both colours of an SVG", async () => {
    expect((await logoColours(TWO, "svg")).sort())
      .toEqual(["0E3A53", "C9A227"]);
  });

  it("reads a PNG, and leaves out its white paper", async () => {
    const png = await sharp({ create: { width: 200, height: 100,
      channels: 3, background: "#ffffff" } }).composite([{
      input: await sharp({ create: { width: 90, height: 50, channels: 3,
        background: "#C2410C" } }).png().toBuffer() }]).png().toBuffer();
    expect(await logoColours(new Uint8Array(png), "png"))
      .toEqual(["C2410C"]);
  });

  it("reads one colour, black on nothing as black", async () => {
    expect(await logoColours(svg('<circle cx="5" cy="5" r="4"/>'),
      "svg")).toEqual(["000000"]);
  });

  it("gives none for what it cannot read", async () => {
    expect(await logoColours(enc("%PDF-1.4 not a picture"), "pdf"))
      .toEqual([]);
    expect(await logoColours(enc("nonsense"), "png")).toEqual([]);
    expect(await logoColours(svg(""), "svg")).toEqual([]);
    // a file the reader would refuse is never drawn
    expect(await logoColours(svg("<script>1</script>"), "svg"))
      .toEqual([]);
  });
});
