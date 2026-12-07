// The act `export-picture` of `film_finish`, from the graphic
// designer's call to the files and their records: gated on a signed
// design deliverable, the ratios from the signed plan, each file a
// finishing act. No model, no network.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingActsOf, marketingKeyedId,
} from "@payroll/marketing/marketing";
import { measureFile } from "@payroll/marketing-delivery-profiles";
import { CLIENT } from "../../marketing/tests/marketing/services/m2a-kit";
import { BRAND, poster } from "./picture-kit";
import { PIECE, pictureRig } from "./picture-rig";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function sheet(r: Awaited<ReturnType<typeof pictureRig>>) {
  const png = path.join(r.dir, "master.png");
  poster(png, 2160, 2160);
  const master = await r.keep("master", new Uint8Array(
    fs.readFileSync(png)), "media", "png");
  const composition = await r.keep("composition", "{}",
    "request-sheet", "json");
  return r.keep("sheet", JSON.stringify({ pictures: [{ master,
    ratio: "1:1", composition }] }), "request-sheet", "json");
}

const act = (timeline: string, profiles: string[]) => ({ client: CLIENT,
  act: "export-picture", piece: PIECE, key: "key-picture-1", timeline,
  profiles });
const PROFILES = ["instagram.feed-image", "instagram.story-image",
  "linkedin.link-image", "x.image"];

describe("film_finish: export-picture", () => {
  it("exports a signed design for four placements, one act each",
    async () => {
      const r = await pictureRig(["1:1", "4:5", "9:16", "1.91:1"]);
      const h = await r.run("graphic-designer", "design-deliverable");
      const t = await sheet(r);
      const started = ask(await h.call("film_finish" as never,
        act(t, PROFILES)));
      expect(started.ok, started.message).toBe(true);
      const done = ask(await h.call("film_finish" as never,
        { client: CLIENT, act: "wait", piece: PIECE,
          job: started.output.job }));
      expect(done.output.state, done.output.why).toBe("done");
      expect(done.output.deliverable).toBe(true);
      expect(done.output.pictures.map((p: any) => [p.profile, p.width,
        p.height])).toEqual([["instagram.feed-image", 1080, 1350],
        ["instagram.story-image", 1080, 1920],
        ["linkedin.link-image", 1200, 627], ["x.image", 1080, 1080]]);
      for (const p of done.output.pictures) {
        const f = await r.ports.files.read(CLIENT, p.ref);
        expect(f.ok).toBe(true);
        const out = path.join(r.dir, `${p.profile}.jpg`);
        if (f.ok) fs.writeFileSync(out, f.bytes);
        const m = await measureFile(out);
        expect([m.format, m.width, m.height]).toEqual(["jpg", p.width,
          p.height]);
      }
      expect(r.drawn).toContain("4:5 1080x1350");
      const acts = await marketingActsOf(r.ports.store, CLIENT,
        marketingKeyedId("piece", CLIENT, PIECE));
      expect(acts.map((a) => [a.pass, a.act, a.engine, a.outcome]))
        .toEqual(Array(4).fill(["picture-export", "export-picture",
          "ffmpeg", "done"]));
      expect(acts.map((a) => a.n)).toEqual([1, 2, 3, 4]);
      expect(BRAND).toHaveLength(3);
    });

  it("refuses a plan that designed 9:16 only, for the feed", async () => {
    const r = await pictureRig(["9:16"]);
    const h = await r.run("graphic-designer", "design-deliverable");
    const t = await sheet(r);
    const s = ask(await h.call("film_finish" as never,
      act(t, ["instagram.feed-image"])));
    const w = ask(await h.call("film_finish" as never, { client: CLIENT,
      act: "wait", piece: PIECE, job: s.output.job }));
    expect(w.output.state).toBe("refused");
    expect(w.output.why).toMatch(/designed 9:16.*4:5 to 1\.91:1/);
    expect(w.output.deliverable).toBe(false);
  });

  it("is the graphic designer's alone", async () => {
    const r = await pictureRig(["4:5"]);
    const h = await r.run("film-editor", "rough-cut");
    const s = ask(await h.call("film_finish" as never,
      act(await sheet(r), ["instagram.feed-image"])));
    expect(s.ok).toBe(false);
    expect(s.message).toMatch(/not-your-task/);
  });
});
