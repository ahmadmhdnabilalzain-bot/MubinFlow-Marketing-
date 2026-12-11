// The blind two-piece comparison on the scripted seam with recorded
// replies. No call is made to any provider.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { askCompare, INLINE_MAX_BYTES, type Seams } from "../src";
import { ok, raw, scripted } from "./kit";

const dir = mkdtempSync(path.join(tmpdir(), "cmp-"));
const mk = (name: string, n: number) => {
  const f = path.join(dir, name);
  writeFileSync(f, new Uint8Array(n).fill(7));
  return f;
};
const seams = (http: Seams["http"]): Seams => ({ http,
  key: async () => "k", sleep: async () => undefined,
  today: "2026-12-10", random: () => 0 });
const side = (n: string, film = 10) => ({ files: [mk(`${n}.mp4`, film)],
  stills: [mk(`${n}1.jpg`, 5), mk(`${n}2.jpg`, 5)] });
const said = (winner: string) => ok(JSON.stringify(
  { winner, reason: "cleaner light" }));

describe("asking which of two pieces is better", () => {
  it("sends both sides, stills then film, with no names", async () => {
    const h = scripted(said("B"));
    const r = await askCompare(side("a"), side("b"), "the look",
      seams(h));
    expect(r).toMatchObject({ ok: true, winner: "B" });
    const body = JSON.parse(h.seen[0]!.body as string);
    const types = body.input.map((p: { type: string }) => p.type);
    expect(types).toEqual(["text", "image", "image", "text", "video",
      "text", "image", "image", "text", "video", "text"]);
    expect(JSON.stringify(body)).not.toContain("client");
    expect(body.input.at(-1).text).toContain("the look");
  });
  it("sends a film over 14 MB through the Files API", async () => {
    const G = "https://generativelanguage.googleapis.com";
    const h = scripted((r) => {
      if (r.method === "DELETE") return raw(200);
      if (r.method === "GET") return raw(200, '{"state":"ACTIVE"}');
      if (r.url.endsWith("/upload/v1beta/files")) return raw(200, "{}",
        { "x-goog-upload-url": `${G}/upload/v1beta/files?upload_id=c1` });
      if (r.url.includes("upload_id=c1")) return raw(200, JSON.stringify(
        { file: { uri: `${G}/v1beta/files/c1`, name: "files/c1" } }));
      return said("A");
    });
    const r = await askCompare(side("a", INLINE_MAX_BYTES + 1),
      side("b"), "the look", seams(h));
    expect(r).toMatchObject({ ok: true, winner: "A" });
    const ask = h.seen.find((x) => x.url.endsWith("/interactions"))!;
    const vids = JSON.parse(ask.body as string).input
      .filter((p: { type: string }) => p.type === "video");
    expect(vids[0].uri).toBe(`${G}/v1beta/files/c1`);
    expect(vids[1].data).toBeDefined();
    expect(h.seen.at(-1)!.method).toBe("DELETE");
  });
  it("says why when the answer is not the shape or refused", async () => {
    const bad = await askCompare(side("a"), side("b"), "x",
      seams(scripted(said("C"))));
    expect(bad.ok).toBe(false);
    const no = await askCompare(side("a"), side("b"), "x",
      seams(scripted(raw(400, "bad"))));
    expect(!no.ok && no.why).toContain("refused (400)");
  });
});
