// LEDGER 4or, 4ox: a model is given a film as its note and figures,
// never as frames; a film with no valid note is a gap; the only picture
// is a crop of each Arabic caption the note marks.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { askCompare, askDetail, describeFilm, filmNoteParts, partsOf }
  from "../src";
import { answer, clipFile, scripted, stillFile } from "./kit";

type P = { type: string; data?: string };
const images = (ps: P[]) => ps.filter((p) => p.type === "image");

describe("a film is given to a model as its note (4ox)", () => {
  it("holds no image when the note marks no Arabic caption", async () => {
    const p = await filmNoteParts("film", clipFile());
    expect(typeof p).not.toBe("string");
    expect(images(p as P[])).toHaveLength(0);
    const t = (p as { text: string }[])[0]!.text;
    expect(t).toContain("Measured by code (true): 2.0 s, 320x240");
    expect(t).toContain("44100 Hz");
  });
  it("holds one crop for each Arabic caption, no more", async () => {
    for (const n of [1, 2, 3]) {
      const p = await filmNoteParts("film", clipFile("a.mp4",
        { arabic: n }));
      expect(images(p as P[])).toHaveLength(n);
    }
  });
  it("a crop is the caption's region, not the frame", async () => {
    const p = await filmNoteParts("film", clipFile("c.mp4",
      { arabic: 1 })) as P[];
    const jpg = Buffer.from(images(p)[0]!.data ?? "", "base64");
    // a jpeg of 192 x 48 (0.6 x 320, 0.2 x 240), not 320 x 240
    const sof = jpg.indexOf(Buffer.from([0xff, 0xc0]));
    expect(jpg.readUInt16BE(sof + 5)).toBe(48);
    expect(jpg.readUInt16BE(sof + 7)).toBe(192);
  });
  it("is a gap when there is no note, never frames", async () => {
    const p = await filmNoteParts("film", clipFile("n.mp4", false));
    expect(typeof p).toBe("string");
    expect(p).toMatch(/motion note gap/);
  });
  it("is a gap when the note is below the floor", async () => {
    const p = await filmNoteParts("film", clipFile("s.mp4",
      { words: 3 }));
    expect(p).toMatch(/motion note gap.*words/);
  });
  it("a film is never read as a picture", async () => {
    expect(await partsOf("film", clipFile())).toBeNull();
    expect(await partsOf("still", stillFile())).not.toBeNull();
  });
  it("no model call is made for a film with no note", async () => {
    const ask = scripted(answer("{}"));
    const f = clipFile("n.mp4", false);
    const d = await describeFilm(f, { ask });
    const x = await askDetail(f, { ask });
    const c = await askCompare({ files: [f], stills: [] }, { files: [f],
      stills: [] }, "x", { ask });
    for (const r of [d, x, c]) {
      expect(r.ok).toBe(false);
      expect(!r.ok && r.why).toMatch(/motion note gap/);
    }
    expect(ask.seen).toHaveLength(0);
  });
  it("a piece with a film sends none of its stills", async () => {
    const ask = scripted(answer('{"winner":"A","reason":"x"}'));
    const side = () => ({ files: [clipFile()], stills: [stillFile()] });
    await askCompare(side(), side(), "the look", { ask });
    expect(images(ask.seen[0]!.parts as P[])).toHaveLength(0);
  });
  it("a piece with no film still sends its stills", async () => {
    const ask = scripted(answer('{"winner":"A","reason":"x"}'));
    const side = () => ({ files: [], stills: [stillFile()] });
    await askCompare(side(), side(), "the cover", { ask });
    expect(images(ask.seen[0]!.parts as P[])).toHaveLength(2);
  });
  it("the source cuts no frame of a film for a model", () => {
    const src = readFileSync(new URL("../src/frames.ts", import.meta.url),
      "utf8");
    expect(src).not.toMatch(/FILM_FRAMES|frames = /);
    expect(src).toContain("isStillFile(file)");
  });
});
