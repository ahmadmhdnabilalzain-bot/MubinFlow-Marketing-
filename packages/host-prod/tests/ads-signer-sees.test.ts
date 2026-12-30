// The creative director signs what they have seen: a still picture as the
// image itself, a film as the watcher's report on that exact file, both
// through the model door the judges use (tools/lib/claude-ask.mjs).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import {
  adActRefusal, adShown, signAsWritten, type AdsCreative,
} from "@payroll/marketing-worker-service";
import { adSigner } from "../src/ads-maker";
import { ADS_FILM_REPORTS, filmReports } from "../src/ads-film-report";
import { filmWatchOf, notesRootOf } from "../src/model-ask";

const ROOT = path.resolve(__dirname, "../../..");
type Block = { type: string; text?: string; source?: { data: string } };
const HELD = "no yes is on record";
const noteOf = (bytes: Uint8Array) => JSON.parse(fs.readFileSync(path.join(
  ROOT, "org/motion-notes",
  `${createHash("sha256").update(bytes).digest("hex")}.json`), "utf8"));
const door = await import(pathToFileURL(path.join(ROOT,
  "tools/lib/claude-ask.mjs")).href) as { contentOf: (task: string,
  files: unknown[], root?: string) => Block[] };

const FILM = fs.readFileSync(path.join(ROOT,
  "lab/w-component-library/loops/navbar.mp4"));
const FILES: Record<string, Uint8Array> = {
  "c/ad-media/a.png": Buffer.from("the picture"),
  "c/ad-media/film.mp4": FILM,
  "c/ad-media/b.mp4": Buffer.from("a second cut"),
  "c/ad-media/unwatched.mp4": Buffer.from("never watched") };
const ad = (file: string, kind: "image" | "video"): AdsCreative => ({
  id: "cr-meta", platform: "meta", text: { en: "Fresh", ar: "" },
  media: { kind, file } });

function world(lifted = true) {
  const kept = new Map<string, unknown>(), seen: Block[][] = [];
  const watched: string[] = [];
  const records = { get: async (c: string, k: string) => kept.get(c + k),
    put: async (c: string, k: string, v: unknown) => {
      kept.set(c + k, v); },
    list: async (c: string) => [...kept].filter(([k]) => k.startsWith(c))
      .map(([k, value]) => ({ key: k.slice(c.length), value })) };
  const bytes = async (_c: string, ref: string) => FILES[ref]!;
  const reports = filmReports({ records: records as never, bytes,
    watch: { held: async () => lifted ? null : HELD,
      watch: async (name, b) => { watched.push(name);
        return noteOf(b); } } });
  const signer = adSigner(async (a) => {
    // the door reads a film's note from the folder the host writes
    const notes = await notesRootOf([...a.files ?? []]);
    seen.push(door.contentOf(a.task, [...a.files ?? []], notes));
    return '{"verdict":"clear","why":"seen"}';
  }, async () => ({ business: "Demo" }) as never, bytes, reports);
  const sign = (c: AdsCreative) => signAsWritten({ records:
    records as never, client: "c", order: "o", signer,
  now: () => "2026-12-25T10:00:00Z" }, c);
  const approve = async (c: AdsCreative) => {
    await records.put("ads-order", "c/o", { built: {}, creatives: {
      "cr-meta": { creative: c, rounds: 0, status: "shown" } } });
    return adActRefusal(records as never, "c", "o", { creative: "cr-meta",
      kind: "approve-creative",
      shown: adShown({ creative: c, rounds: 0 } as never) });
  };
  return { sign, approve, seen, watched, records };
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
  it("has the watcher's report on that very film, kept on the order",
    async () => {
      const w = world(), film = ad("c/ad-media/film.mp4", "video");
      expect(await w.sign(film)).toBeNull();
      const text = w.seen[0]!.map((b) => b.text ?? "").join("\n");
      expect(text).toContain("a video, given as notes and figures");
      await w.sign({ ...film, text: { en: "Again", ar: "" } });
      expect(w.watched).toEqual(["film.mp4"]);
      const hash = createHash("sha256").update(FILM).digest("hex");
      expect(await w.records.get(ADS_FILM_REPORTS, `c/o/${hash}`))
        .toBeDefined();
    });
  it("watches nothing while the hold stands, and signs nothing",
    async () => {
      const w = world(false), film = ad("c/ad-media/film.mp4", "video");
      expect(await w.sign(film)).toBe(HELD);
      expect(await w.approve(film)).toBe("unsigned");
      expect([w.watched, w.seen]).toEqual([[], []]);
    });
  it("watches the client's own file of a linked film, never the link",
    async () => {
      const w = world();
      const link = { ...ad("c/ad-media/a.png", "image"),
        film: "https://youtube.com/watch?v=abcdefghijk" };
      expect(await w.sign(link)).toContain("has not come");
      expect([w.watched, w.seen]).toEqual([[], []]);
      const filed = { ...link, filmFile: "c/ad-media/film.mp4" };
      expect(await w.sign(filed)).toBeNull();
      expect(w.watched).toEqual(["film.mp4"]);
      expect(await w.approve(filed)).toBeNull();
      expect(await w.approve({ ...filed, filmFile: "c/ad-media/b.mp4" }))
        .toBe("unsigned");
    });
  it("watches a changed file afresh: the old report is not used",
    async () => {
      const w = world();
      const filed = (filmFile: string) => ({ ...ad("c/ad-media/a.png",
        "image"), film: "https://youtube.com/watch?v=abcdefghijk",
      filmFile });
      expect(await w.sign(filed("c/ad-media/film.mp4"))).toBeNull();
      expect(await w.sign(filed("c/ad-media/film.mp4"))).toBeNull();
      expect(w.watched).toEqual(["film.mp4"]);
      await w.sign(filed("c/ad-media/b.mp4"));
      expect(w.watched).toEqual(["film.mp4", "b.mp4"]);
    });
  it("asks one client film, and the next waits for the owner's word (5au)",
    async () => {
      const kept = world().records, watched: string[] = [];
      const report = filmReports({ records: kept as never,
        bytes: async (_c, ref) => FILES[ref]!,
        watch: { held: async (n) => n ? "one film first" : null,
          watch: async (name) => { watched.push(name);
            throw new Error("fell short"); } } });
      const ask = (o: string, file: string) => report("c", o, { file });
      await ask("o1", "c/ad-media/film.mp4");
      expect(await ask("o2", "c/ad-media/unwatched.mp4"))
        .toEqual({ waits: "one film first" });
      await ask("o1", "c/ad-media/film.mp4");
      expect(watched).toEqual(["film.mp4", "film.mp4"]);
    });
  it("holds on the real record: no yes to watching films yet",
    async () => {
      const real = filmWatchOf({}, { service: "paid-social" });
      expect(await real.held(0)).toContain("before the owner says yes");
    });
  it("does not count the watcher's own hold as a failed try",
    async () => {
      class FilmWatchHeld extends Error {}
      let on = true;
      const report = filmReports({ records: world().records as never,
        bytes: async () => FILM, watch: { held: async () => null,
          watch: async () => {
            if (on) throw new FilmWatchHeld("one film first");
            return noteOf(FILM);
          } } });
      const ask = () => report("c", "o2", { file: "c/ad-media/film.mp4" });
      for (let i = 0; i < 4; i += 1) {
        expect(await ask()).toEqual({ waits: "one film first" });
      }
      on = false;
      expect(await ask()).toHaveProperty("note");
    });
});
