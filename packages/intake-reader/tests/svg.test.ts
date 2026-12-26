import { describe, expect, it } from "vitest";
import { createIntakeReader } from "../src/reader";
import type { FileRecord } from "../src/types";
import { answerFor, pngOf, scripted } from "./kit";

const enc = (s: string) => new TextEncoder().encode(s);
const sinkOf = () => { const got: FileRecord[] = [];
  return { got, sink: { file: (r: FileRecord) => { got.push(r); } } }; };
const MARK = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 "
  + "200 60\"><title>Dune Cafe</title><rect width=\"200\" height=\"60\" "
  + "fill=\"#10151c\"/><text x=\"10\" y=\"40\" fill=\"#f4f6f8\">Dune "
  + "Cafe</text></svg>";
const bad = (inner: string) => enc(MARK.replace("</svg>", `${inner}</svg>`));

describe("an SVG is read as text and as a picture", () => {
  it("takes the XML and sees the drawing as a PNG", async () => {
    const m = scripted((r) => answerFor(r, { 2: ["Dune Cafe"] }),
      { cost: 1200 });
    const { got, sink } = sinkOf();
    const { reader } = createIntakeReader({ see: m.see, sink });
    const r = await reader({ client: "demo", bytes: enc(MARK), extension: "svg",
      purpose: "other" });
    expect(r.ok && r.text).toContain("viewBox=\"0 0 200 60\"");
    expect(r.ok && r.text).toContain("#f4f6f8");
    expect(r.ok && r.text).toContain("[Page 2, seen]\nDune Cafe");
    expect(m.calls[0]?.parts[0]?.part?.mediaType).toBe("image/png");
    const png = m.calls[0]?.parts[0]?.part?.data ?? new Uint8Array();
    expect(png[0]).toBe(0x89);
    expect(got[0]).toMatchObject({ kind: "picture", costMicros: 1200,
      pages: [{ page: 1, how: "taken" }, { page: 2, how: "seen" }] });
  });
  it("still gives the XML when there is no model to see", async () => {
    const { reader } = createIntakeReader();
    const r = await reader({ client: "demo", bytes: enc(MARK), extension: "svg",
      purpose: "other" });
    expect(r.ok && r.text).toContain("<title>Dune Cafe</title>");
    expect(r.ok && r.text).toContain("no model to see it");
  });
  it("refuses a script, a handler and a link out, with the reason",
    async () => {
      const { got, sink } = sinkOf();
      const m = scripted(() => ({ pages: [], fields: [] }));
      const { reader } = createIntakeReader({ see: m.see, sink });
      const cases: [string, string][] = [
        ["<script>alert(1)</script>", "contains a script"],
        ["<rect onload=\"x()\" width=\"1\" height=\"1\"/>",
          "contains an event handler"],
        ["<image href=\"https://evil.example/a.png\"/>",
          "links outside the file"],
        ["<use xlink:href=\"http://evil.example/s.svg#a\"/>",
          "links outside the file"],
        ["<rect style=\"fill:url(https://evil.example/f)\"/>",
          "links outside the file"]];
      for (const [inner, why] of cases) {
        expect(await reader({ client: "demo", bytes: bad(inner),
            extension: "svg",
          purpose: "other" })).toEqual({ ok: false, reason: "unreadable" });
        expect(got.at(-1)?.leftOut.join()).toContain(why);
      }
      expect(m.calls).toHaveLength(0);
    });
  it("allows links inside the file", async () => {
    const { reader } = createIntakeReader();
    const r = await reader({ client: "demo",
        bytes: bad("<defs><path id=\"p\" d=\"M0 0\"/>"
      + "</defs><use href=\"#p\"/>"), extension: "svg", purpose: "other" });
    expect(r.ok).toBe(true);
  });
  it("calls bytes that are not an SVG unreadable", async () => {
    const { reader } = createIntakeReader();
    expect(await reader({ client: "demo", bytes: enc("not a drawing"),
        extension: "svg",
      purpose: "other" })).toEqual({ ok: false, reason: "unreadable" });
  });
});

describe("code and data files are read as text", () => {
  it("reads json, js, ts and css", async () => {
    const { reader } = createIntakeReader();
    for (const [ext, src] of [["json", "{\"brand\":\"Dune\"}"],
      ["js", "const colour = \"#10151c\";"],
      ["ts", "export const a: number = 1;"],
      ["css", ":root{--ink:#10151c}"]] as const) {
      expect(await reader({ client: "demo", bytes: enc(src), extension: ext,
        purpose: "other" })).toEqual({ ok: true, text: src,
        fields: [] });
    }
  });
  it("keeps the size cap on text", async () => {
    const { reader } = createIntakeReader({ limits: { maxBytes: 10 } });
    expect(await reader({ client: "demo", bytes: enc("x".repeat(50)),
        extension: "js",
      purpose: "other" })).toEqual({ ok: false, reason: "too-large" });
  });
});

describe("a picture with no writing on it", () => {
  it("is read, and says it holds no writing", async () => {
    const m = scripted((r) => answerFor(r, {}));
    const { got, sink } = sinkOf();
    const { reader } = createIntakeReader({ see: m.see, sink });
    const r = await reader({ client: "demo", bytes: pngOf(180, 180),
        extension: "png",
      purpose: "other" });
    expect(r).toMatchObject({ ok: true,
      text: "[A picture with no writing on it]" });
    expect(got[0]).toMatchObject({ outcome: "read",
      pages: [{ page: 1, how: "seen" }] });
  });
});
