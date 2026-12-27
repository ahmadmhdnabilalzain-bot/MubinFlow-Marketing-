// The proof of part F, scripted, no model and no paid call: a film of
// three shots walked from a signed generation plan through media_make
// (scripted adapters, real small files; one redo, one refused
// over-estimate, one refused unplanned asset). The shots are films:
// the film flow makes them with its journal, and media_make files them
// (act film) for the reviewer. Then film_finish (the
// Blender engine) to a deliverable that passes the reel profile and
// the viewer; the cost of the piece from its records. Each act of
// the finish is a unit of the queue (a worker takes it, with a lease);
// the film carries a title and a caption in English and in Arabic,
// rendered by the studio and placed by Blender.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingFinishAct, marketingMachineRates, marketingPieceCost,
} from "@payroll/marketing/marketing";
import { marketingEditBlenderEngine } from "@payroll/marketing-edit";
import {
  enqueue, intervalBeat, QUEUE_DEFAULTS, runWorker,
} from "@payroll/marketing-queue";
import {
  finishHandler, FINISH_KIND, migrateAll, queuedFinishJobs,
} from "../../host-prod/src";
import { freshDb } from "../../host-prod/tests/kit";
import { faint, words } from "./words";
import {
  judge, make,
} from "../../marketing/tests/marketing/services/mk-kit";
import {
  said, storeDoc,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { ask, CLIENT, finishRig, PIECE, planBody } from "./kit";
import { flowFilm } from "./flow-films";

const OUT = path.join(os.tmpdir(), "finish-proof-out");
const hasBlender = (() => { try {
  marketingEditBlenderEngine({}); return !!(process.env.MARKETING_BPY_PYTHON
    ?? fs.existsSync(path.join(os.homedir(),
      ".cache/mubinflow-bpy/bin/python"))); } catch { return false; } })();
const GAIN = Number(process.env.PROOF_GAIN ?? -6);
const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };

const fin = (act: string, key: string, timeline: string,
  more: Record<string, unknown> = {}) => ({ client: CLIENT, act,
  piece: PIECE, key, timeline, ...more });
const wait = (job: string) => ({ client: CLIENT, act: "wait",
  piece: PIECE, job });

describe.skipIf(!hasBlender)("part F: a generated film, finished", () => {
  it("goes from the signed plan to a deliverable, refusals once", async () => {
    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    const db = await freshDb();
    await migrateAll(db);
    const now = () => Date.now();
    const jobs = queuedFinishJobs(db, async (w) => enqueue(db, now, {
      id: `u-${w.key}`, client: w.client, kind: w.kind, uniqueKey: w.key!,
      payload: w.payload }), now, { pollMs: 100 });
    const r = await finishRig(OUT, jobs);
    const stop = new AbortController();
    const worker = runWorker({ db, now, id: "proof-worker", slots: 1,
      idleMs: 50, settings: QUEUE_DEFAULTS, beat: intervalBeat(db, now),
      handlers: { [FINISH_KIND]: finishHandler((p) => marketingFinishAct(
        { ports: r.ports, runner: r.runner }, p)) } }, stop.signal);
    const gen = await r.run("generation-specialist", "generation-plan");
    const rev = await r.run("quality-reviewer", "generation-plan");
    const call = async (h: typeof gen, tool: string, x: unknown) =>
      ask(await h.call(tool as never, x));
    // media_make: the unplanned asset and the over-estimate, unpaid.
    expect(said(await gen.call("media_make", make("surprise",
      "key-surprise")))).toMatch(/not-in-plan/);
    expect(said(await gen.call("media_make", make("voice-one",
      "key-voice")))).toMatch(/over-estimate/);
    expect(r.media.log).toHaveLength(0);
    // The still: refused once, redone, accepted; then the music.
    await call(gen, "media_make", make("still-one", "key-still-1"));
    await call(rev, "media_make", judge("still-one", 1, "refuse",
      { note: "The light is cold" }));
    await call(gen, "media_make", make("still-one", "key-still-2",
      { redo: { replaces: 1, why: "The light is cold" } }));
    await call(rev, "media_make", judge("still-one", 2, "accept"));
    expect((await call(gen, "media_make", make("music-one", "key-music")))
      .output.usable).toBe(true);
    await call(rev, "media_make", judge("music-one", 1, "accept"));
    // A plan that lists films does not finish before they are accepted.
    const early = await r.run("film-editor", "rough-cut");
    expect(said(await early.call("film_finish", fin("conform",
      "key-early-1", "none")))).toMatch(
      /not-ready: assets not yet accepted: shot-one, shot-two, shot-three/);
    // Films have one road: none is made here; the flow's are filed.
    const filing = (id: string) => ({ ...make(id, `key-${id}`),
      act: "film" });
    expect(said(await gen.call("media_make", make("shot-one",
      "key-shot-made")))).toMatch(/a film is made in the film flow/);
    expect(said(await gen.call("media_make", filing("shot-one"))))
      .toMatch(/no-journal/);
    for (const [i, id] of ["shot-one", "shot-two", "shot-three"]
      .entries()) {
      flowFilm(id, 90 * i);
      expect((await call(gen, "media_make", filing(id)))
        .output.usable).toBe(true);
      await call(rev, "media_make", judge(id, 1, "accept"));
    }
    expect(r.media.log).toHaveLength(3);
    // The plan is amended without the voice and signed again.
    await storeDoc(r, "generation-plan", 2, "signed-off", signed, CLIENT,
      false, (b: any) => ({ ...planBody(b), total: { total: 2_000_000 },
        rejected: planBody(b).rejected.map((x: { covers: string[] }) => ({
          ...x, covers: x.covers.filter((c) => c !== "voice-one") })),
        assets: planBody(b).assets.filter((a: any) =>
          a.id !== "voice-one") }));
    const files = (await r.attempts.list(CLIENT, PIECE))
      .filter((a) => a.state === "accepted");
    const of = (id: string) => files.find((a) => a.asset === id)!.file!;
    const film = (gain: number, layers: unknown[]) => ({
      canvas: { width: 1080, height: 1920, fps: 30 },
      sources: [["s1", "shot-one"], ["s2", "shot-two"],
        ["s3", "shot-three"], ["music", "music-one"]].map(([id, a]) =>
        ({ id, path: of(a!) })),
      tracks: [{ id: "v1", kind: "video", items: [
        { id: "c1", source: "s1", in: 0, out: 1.6 },
        { id: "c2", source: "s2", in: 0, out: 1.6,
          join: { kind: "dissolve", seconds: 0.3, props: {} } },
        { id: "c3", source: "s3", in: 0, out: 1.6, grade:
          { temperature: 0.08 },
        join: { kind: "dissolve", seconds: 0.3, props: {} } }] },
      { id: "a1", kind: "audio", items: [{ id: "bed", source: "music",
        at: 0, gainDb: gain, fadeIn: 0.2, fadeOut: 0.6 }] }],
      grade: { contrast: 1.06, saturation: 1.08 }, layers });
    const keep = async (x: unknown) => {
      const put = await r.ports.files.put(CLIENT, { purpose: "other",
        extension: "json", bytes: new TextEncoder().encode(
          JSON.stringify(x)) });
      if (!put.ok) throw new Error(put.message);
      return put.ref;
    };
    const tl = await keep(film(GAIN, words()));
    const tlFaint = await keep(film(GAIN, faint()));
    const tlQuiet = await keep(film(-40, []));
    const tlPlain = await keep(film(GAIN, []));
    const editor = await r.run("film-editor", "rough-cut");
    const colour = await r.run("film-editor", "grade-pass");
    const sound = await r.run("film-editor", "sound-pass");
    const maker = await r.run("film-editor", "video-deliverable");
    // Refusals of film_finish, each once.
    expect(said(await colour.call("film_finish", fin("grade", "key-grade-0",
      tl)))).toMatch(/not-ready: the piece has no rough-cut/);
    expect(said(await colour.call("film_finish", fin("conform", "key-conf-0",
      tl)))).toMatch(/not-your-task/);
    // The rough cut: a job at once, then its result.
    const c = ask(await editor.call("film_finish", fin("conform",
      "key-conform-1", tl)));
    expect(c.output.state).toBe("running");
    const cw = ask(await editor.call("film_finish", wait(c.output.job)));
    if (cw.output.state !== "done") console.log(JSON.stringify(cw.output));
    expect(cw.output).toMatchObject({ state: "done", act: "conform" });
    await storeDoc(r, "rough-cut", 1, "signed-off", signed);
    expect(ask(await editor.call("film_finish", fin("conform",
      "key-conform-1", tl))).output.replayed).toBe(true);
    // Grade (frames) and mix (a draft with sound), each its own pass.
    const g = ask(await colour.call("film_finish", fin("grade", "key-grade-1",
      tl, { times: [0.4, 2.1, 3.9] })));
    const gw = ask(await colour.call("film_finish", wait(g.output.job)));
    expect(gw.output.frames).toHaveLength(3);
    await storeDoc(r, "grade-pass", 1, "draft");
    const m = ask(await sound.call("film_finish", fin("mix", "key-mix-1",
      tl)));
    const mw = ask(await sound.call("film_finish", wait(m.output.job)));
    expect(mw.output.state).toBe("done");
    // a stored film has no edit list: it can be sent as it was watched
    const listed = async (ref: string) => {
      const f = await r.ports.files.read(CLIENT, ref);
      return !f.ok || Buffer.from(f.bytes).includes("edts");
    };
    expect(await listed(mw.output.file)).toBe(false);
    // The export needs both passes: one is missing, then it is there.
    expect(said(await maker.call("film_finish", fin("export",
      "key-export-n", tl, { profile: "instagram.reel", rateClass: "film" }))))
      .toMatch(/not-ready: the piece has no sound-pass/);
    await storeDoc(r, "sound-pass", 1, "draft");
    // The export goes by its profile: a file off it is refused.
    expect(said(await maker.call("film_finish", fin("export", "key-export-0",
      tl, { draft: true, profile: "instagram.reel" })))).toMatch(/draft/);
    const bad = ask(await maker.call("film_finish", fin("export",
      "key-export-1", tlPlain, { profile: "youtube.long-film",
        rateClass: "film" })));
    const badw = ask(await maker.call("film_finish", wait(
      bad.output.job)));
    expect(badw.output.state).toBe("refused");
    expect(badw.output.why).toMatch(/delivers 1920x1080/);
    // Words on a ground too weak to read: refused with the studio's
    // reason, before anything is rendered.
    const weak = ask(await maker.call("film_finish", fin("export",
      "key-export-weak", tlFaint, { profile: "instagram.reel",
        rateClass: "film" })));
    const weakw = ask(await maker.call("film_finish", wait(
      weak.output.job)));
    expect(weakw.output.state).toBe("refused");
    expect(weakw.output.why).toMatch(/words on screen: caption-faint:/);
    console.log(weakw.output.why);
    // A film far too quiet for its target: the export sets the mix to
    // the profile's loudness, and keeps what it measured.
    const hush = ask(await maker.call("film_finish", fin("export",
      "key-export-quiet", tlQuiet, { profile: "instagram.reel",
        rateClass: "film" })));
    const hushw = ask(await maker.call("film_finish", wait(
      hush.output.job)));
    console.log(JSON.stringify(hushw.output.measures.loudness));
    expect(hushw.output.state).toBe("done");
    expect(hushw.output.measures.loudness.beforeLufs).toBeLessThan(-30);
    expect(Math.abs(hushw.output.measures.loudness.afterLufs + 14))
      .toBeLessThan(1);
    const e = ask(await maker.call("film_finish", fin("export", "key-export-2",
      tl, { profile: "instagram.reel",
        rateClass: "film" })));
    const ew = ask(await maker.call("film_finish", wait(e.output.job)));
    console.log(JSON.stringify(ew.output));
    expect(ew.output).toMatchObject({ state: "done", deliverable: true,
      looked: "usable", profile: "instagram.reel" });
    // The piece's cost, from its records.
    const cost = await marketingPieceCost(r.ports.store, CLIENT,
      r.pieceId, marketingMachineRates("2026-12-08").rates);
    console.log(JSON.stringify(cost));
    expect(cost.byCraft.generation).toBe(40_000 * 2 + 600_000 * 3
      + 100_000);
    expect(cost.machineMs).toBeGreaterThan(0);
    expect(cost.byCraft.finishing).toBeGreaterThan(0);
    expect(cost.unrated).toEqual([]);
    // The frames of the finished film, to look at.
    const file = await r.ports.files.read(CLIENT, ew.output.file);
    if (!file.ok) throw new Error(file.message);
    expect(await listed(ew.output.file)).toBe(false);
    fs.writeFileSync(path.join(OUT, "film.mp4"), file.bytes);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i",
      path.join(OUT, "film.mp4"), "-vf", "fps=2,scale=270:480,tile=4x2",
      "-frames:v", "1", path.join(OUT, "sheet.png")]);
    for (const [name, sec] of [["en", 1.2], ["ar", 3.2]] as const) {
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(sec),
        "-i", path.join(OUT, "film.mp4"), "-frames:v", "1",
        path.join(OUT, `frame-${name}.png`)]);
    }
    stop.abort(); await worker;
    const acts = await r.ports.store.list(CLIENT, "finishing-act",
      () => true);
    expect(acts.ok && acts.records.map((x) =>
      `${x.record.pass}#${x.record.n}:${x.record.outcome}`).sort())
      .toEqual(["grade-pass#1:done", "rough-cut#1:done",
        "sound-pass#1:done", "video-deliverable#1:refused",
        "video-deliverable#2:refused", "video-deliverable#3:done",
        "video-deliverable#4:done"]);
  });
});
