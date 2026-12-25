// The creative director signs what they have seen: a still picture as the
// image itself, a film as the watcher's report on that exact file, both
// through the model door the judges use (tools/lib/claude-ask.mjs).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import {
  adActRefusal, adMark, signAsWritten, type AdsCreative,
} from "@payroll/marketing-worker-service";
import { adSigner } from "../src/ads-maker";

const ROOT = path.resolve(__dirname, "../../..");
type Block = { type: string; text?: string; source?: { data: string } };
const door = await import(pathToFileURL(path.join(ROOT,
  "tools/lib/claude-ask.mjs")).href) as { contentOf: (task: string,
  files: unknown[], root?: string) => Block[] };

const FILM = fs.readFileSync(path.join(ROOT,
  "lab/w-component-library/loops/navbar.mp4"));
const FILES: Record<string, Uint8Array> = {
  "c/ad-media/a.png": Buffer.from("the picture"),
  "c/ad-media/film.mp4": FILM,
  "c/ad-media/unwatched.mp4": Buffer.from("never watched") };
const ad = (file: string, kind: "image" | "video"): AdsCreative => ({
  id: "cr-meta", platform: "meta", text: { en: "Fresh", ar: "" },
  media: { kind, file } });

function world() {
  const kept = new Map<string, unknown>(), seen: Block[][] = [];
  const records = { get: async (c: string, k: string) => kept.get(c + k),
    put: async (c: string, k: string, v: unknown) => {
      kept.set(c + k, v); }, list: async () => [] };
  const signer = adSigner(async (a) => {
    seen.push(door.contentOf(a.task, a.files ?? [], ROOT));
    return '{"verdict":"clear","why":"seen"}';
  }, async () => ({ business: "Demo" }) as never,
  async (_c, ref) => FILES[ref]!);
  const sign = (c: AdsCreative) => signAsWritten({ records:
    records as never, client: "c", order: "o", signer,
  now: () => "2026-12-25T10:00:00Z" }, c);
  const approve = async (c: AdsCreative) => {
    await records.put("ads-order", "c/o", { built: {}, creatives: {
      "cr-meta": { creative: c, rounds: 0, status: "shown" } } });
    return adActRefusal(records as never, "c", "o", { creative: "cr-meta",
      kind: "approve-creative", shown: adMark(c, 0) });
  };
  return { sign, approve, seen };
}

describe("the signer sees the ad", () => {
  it("is sent the picture itself, its bytes unchanged", async () => {
    const w = world();
    expect(await w.sign(ad("c/ad-media/a.png", "image"))).toBeNull();
    const image = w.seen[0]!.find((b) => b.type === "image")!;
    expect(Buffer.from(image.source!.data, "base64").toString())
      .toBe("the picture");
  });
  it("sends no picture for an ad of words only", async () => {
    const w = world();
    const { media: _m, ...words } = ad("x", "image");
    expect(await w.sign(words)).toBeNull();
    expect(w.seen[0]!.filter((b) => b.type === "image")).toEqual([]);
  });
  it("voids the signature when the picture is swapped", async () => {
    const w = world(), signed = ad("c/ad-media/a.png", "image");
    await w.sign(signed);
    expect(await w.approve(signed)).toBeNull();
    expect(await w.approve(ad("c/ad-media/b.png", "image")))
      .toBe("unsigned");
  });
  it("is given the watcher's report on that very film", async () => {
    const w = world();
    expect(await w.sign(ad("c/ad-media/film.mp4", "video"))).toBeNull();
    const text = w.seen[0]!.map((b) => b.text ?? "").join("\n");
    expect(text).toContain("a video, given as notes and figures");
  });
  it("signs no film without a report, and no film link", async () => {
    const w = world(), film = ad("c/ad-media/unwatched.mp4", "video");
    await expect(w.sign(film)).rejects.toThrow(/no signature.*no note/);
    expect(await w.approve(film)).toBe("unsigned");
    const link = { ...ad("c/ad-media/a.png", "image"),
      film: "https://youtube.com/watch?v=x" };
    await expect(w.sign(link)).rejects.toThrow(/no signature/);
    expect(w.seen).toEqual([]);
  });
});
