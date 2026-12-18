// LEDGER 4pk through the host: film and picture calls work, and a
// prompt copied from a reference note is refused before any price or
// call. A dry run: only `estimate` is used and the stand-in http
// would throw if anything were sent.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { motionNoteCheck } from "../src/note-source";
import { ENV, FULL, freshDb, host } from "./kit";

const ORG = path.join(__dirname, "../../../org");
const notes = () => fs.readdirSync(path.join(ORG, "motion-notes"))
  .filter((f) => f.endsWith(".json")).map((f) => JSON.parse(
    fs.readFileSync(path.join(ORG, "motion-notes", f), "utf8")));
/** The longest run of timeline words a note holds, as a candidate. */
const copied = () => {
  const n = notes().find((x) => x.timeline.length > 2)!;
  return n.timeline.map((e: any) => [e.what, e.direction, e.speed,
    e.easing].flat().join(" ")).join(" ");
};
const FRESH = "a baker lifts a tray of warm date bread from the oven "
  + "while morning light crosses the counter and steam rises slowly";

async function media() {
  const sent: string[] = [];
  const http = async (r: { url: string }) => {
    sent.push(r.url); throw new Error("nothing may be sent");
  };
  const h = await host(await freshDb(), { http: { media: http },
    env: { ...ENV, FAL_KEY: "fal-test-key-0001" } }, {
    secrets: { ...FULL.secrets, "fal-key": "FAL_KEY" },
    vendors: { ...FULL.vendors, media: { fal: { on: true,
      keySecret: "fal-key" } } } } as never);
  return { h, sent };
}

describe("the host reads the notes on disk", () => {
  it("holds every note and the sections of the rules file", async () => {
    const c = await motionNoteCheck()("demo-bakery");
    expect(c!.notes.length).toBeGreaterThanOrEqual(12);
    expect(c!.sections).toContain("hook");
    expect(c!.own).toEqual([]);
  });
  it("exempts an order's own films by sha", async () => {
    const sha = notes()[0].sha256;
    const c = await motionNoteCheck({ own: () => [sha] })("demo-bakery");
    expect(c!.own).toEqual([sha]);
  });
  it("answers undefined, not an empty list, where the notes are "
    + "missing", async () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), "org-"));
    expect(await motionNoteCheck({ orgDir: empty })("c")).toBeUndefined();
    fs.rmSync(empty, { recursive: true });
  });
});

describe("a film and a picture call through the host", () => {
  for (const [kind, model] of [["video", "muse_video_2_0"],
    ["video", "happy_wan"], ["image", "nano_banana_3"]] as const) {
    it(`${model}: a copied note is refused, an original prompt is `
      + "priced, nothing is sent", async () => {
      const { h, sent } = await media();
      const put = async (prompt: string) => ((await h.ports.files.put(
        "demo-bakery", { purpose: "request-sheet", extension: "json",
          bytes: new TextEncoder().encode(JSON.stringify({ sheet: 1, kind,
            prompt })) }) as any).ref as string);
      const ask = (requestSheet: string) => ({ requestSheet, kind,
        provider: "fal", model, step: "generate", piece: "p1",
        stepId: "s1", component: "c1", asked: kind === "video"
          ? { width: 720, height: 1280, lengthSeconds: 5, format: "mp4" }
          : { width: 1024, height: 1024, format: "png" } }) as never;
      const bad: any = await h.ports.media.estimate("demo-bakery",
        ask(await put(copied())));
      expect(bad.ok).toBe(false);
      expect(bad.message).toContain("4pk");
      const ok: any = await h.ports.media.estimate("demo-bakery",
        ask(await put(FRESH)));
      expect(ok.message ?? "").not.toContain("4pk");
      expect(ok.ok, ok.message).toBe(true);
      expect(sent).toEqual([]);
      await h.close();
    });
  }
});
