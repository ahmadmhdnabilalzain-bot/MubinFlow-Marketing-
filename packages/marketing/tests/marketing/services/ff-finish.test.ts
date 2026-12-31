// `film_finish` with a scripted runner (no editing program): who may
// call, what a pass needs, what a job answers, what is recorded.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, type FinishRunner,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { fakeViewer } from "../media-fake";
import { CLIENT, PERIOD, m2aRig, said, storeDoc } from "./m2a-kit";

const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };
const ok: FinishRunner = async (q) => ({ ok: true, out: { frames: [],
  measures: {}, device: "cpu", machineMs: 1000,
  file: `${q.client}/media/film.mp4`, ...(q.profile
    ? { delivered: q.profile } : {}) } });

async function rig(runner?: FinishRunner, viewer = {}) {
  const r = await m2aRig();
  const ports = { ...r.ports, viewer: fakeViewer(viewer) };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, runner
    ? { finish: { runner } } : {});
  const tl = await ports.files.put(CLIENT, { purpose: "other",
    extension: "json", bytes: new TextEncoder().encode("{}") });
  if (!tl.ok) throw new Error(tl.message);
  const run = async (agent: string, artifact: string,
    kind = "start", version = 1) => {
    const step = { kind, artifact, version, period: PERIOD,
      by: agent, key: "k1" } as MarketingStep;
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never,
      step: kind as "start", version, key: "k1",
      todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  return { ...r, ports, run, tl: tl.ref };
}
const act = (tl: string, a: string, key: string, more = {}) => ({
  client: CLIENT, act: a, piece: "k1", key, timeline: tl, ...more });
const call = async (h: any, x: unknown) => (await h.call("film_finish", x));
const waitOn = (job: string) => ({ client: CLIENT, act: "wait",
  piece: "k1", job });

describe("film_finish", () => {
  it("refuses the wrong caller, an earlier pass unsigned, no engine",
    async () => {
      const r = await rig();
      const colour = await r.run("film-editor", "grade-pass");
      const editor = await r.run("film-editor", "rough-cut");
      // conform is the film editor's: another maker may only wait
      const other = await r.run("graphic-designer", "design-deliverable");
      expect(said(await call(other, act(r.tl, "conform", "key-conf-01"))))
        .toMatch(/not-your-task/);
      expect(said(await call(colour, act(r.tl, "grade", "key-grade-01"))))
        .toMatch(/not-ready: the piece has no rough-cut/);
      await storeDoc(r, "production-plan", 1, "signed-off", signed);
      expect(said(await call(editor, act(r.tl, "conform", "key-conf-01"))))
        .toMatch(/not-connected/);
      await storeDoc(r, "rough-cut", 1, "in-review");
      expect(said(await call(colour, act(r.tl, "grade", "key-grade-01"))))
        .toMatch(/not-ready: the rough-cut is in-review/);
    });
  it("answers a job at once, replays by key, records the act",
    async () => {
      const r = await rig(ok);
      await storeDoc(r, "production-plan", 1, "signed-off", signed);
      const editor = await r.run("film-editor", "rough-cut");
      const a = await call(editor, act(r.tl, "conform", "key-conf-01",
        { draft: true }));
      expect(a.output.state).toBe("running");
      const w = await call(editor, waitOn(a.output.job));
      expect(w.output).toMatchObject({ state: "done", device: "cpu" });
      const again = await call(editor, act(r.tl, "conform", "key-conf-01",
        { draft: true }));
      expect(again.output).toMatchObject({ replayed: true });
      expect(said(await call(editor, act(r.tl, "export", "key-conf-01",
        { profile: "instagram.reel" })))).toMatch(/key-used/);
      expect(said(await call(editor, waitOn("nothing"))))
        .toMatch(/no such job/);
      const l = await r.ports.store.list(CLIENT, "finishing-act",
        () => true);
      expect(l.ok && l.records.map((x) => x.record)).toMatchObject([
        { pass: "rough-cut", engine: "draft", machineMs: 1000,
          outcome: "done" }]);
    });
  it("hands the film's class to the engine and keeps it on the act",
    async () => {
      const got: unknown[] = [];
      const r = await rig((q) => { got.push(q.rateClass); return ok(q); });
      await storeDoc(r, "production-plan", 1, "signed-off", signed);
      await storeDoc(r, "rough-cut", 1, "signed-off", signed);
      await storeDoc(r, "grade-pass", 1, "draft");
      await storeDoc(r, "sound-pass", 1, "draft");
      const h = await r.run("film-editor", "video-deliverable");
      const a = await call(h, act(r.tl, "export", "key-export-1",
        { profile: "instagram.reel", rateClass: "cinematic" }));
      await call(h, waitOn(a.output.job));
      expect(got).toEqual(["cinematic"]);
      const l = await r.ports.store.list(CLIENT, "finishing-act", () => true);
      expect(l.ok && l.records.map((x) => x.record.rateClass))
        .toEqual(["cinematic"]);
    });
  it("stamps an export with the version its run makes", async () => {
    const r = await rig(ok);
    await storeDoc(r, "production-plan", 1, "signed-off", signed);
    await storeDoc(r, "rough-cut", 1, "signed-off", signed);
    await storeDoc(r, "grade-pass", 1, "draft");
    await storeDoc(r, "sound-pass", 1, "draft");
    // version 2 was sent back: this run makes version 3
    const h = await r.run("film-editor", "video-deliverable", "submit", 2);
    const a = await call(h, act(r.tl, "export", "key-export-1",
      { profile: "instagram.reel" }));
    await call(h, waitOn(a.output.job));
    const l = await r.ports.store.list(CLIENT, "finishing-act", () => true);
    expect(l.ok && l.records.map((x) => x.record.docVersion)).toEqual([3]);
  });
  it("exports only in the design's or video's own task", async () => {
    const r = await rig(ok);
    await storeDoc(r, "production-plan", 1, "signed-off", signed);
    await storeDoc(r, "rough-cut", 1, "signed-off", signed);
    await storeDoc(r, "grade-pass", 1, "draft");
    await storeDoc(r, "sound-pass", 1, "draft");
    const h = await r.run("film-editor", "grade-pass");
    expect(said(await call(h, act(r.tl, "export", "key-export-1",
      { profile: "instagram.reel" })))).toMatch(/own task/);
  });
  it("keeps a refusal of the engine, with its words and no file",
    async () => {
      const no: FinishRunner = async () => ({ ok: false, code: "refused",
        message: "delivery:instagram.reel: the file has an edit list" });
      const r = await rig(no);
      await storeDoc(r, "production-plan", 1, "signed-off", signed);
      const editor = await r.run("film-editor", "rough-cut");
      const a = await call(editor, act(r.tl, "conform", "key-conf-01"));
      const w = await call(editor, waitOn(a.output.job));
      expect(w.output).toMatchObject({ state: "refused" });
      expect(w.output.why).toMatch(/edit list/);
      expect(w.output.file).toBeUndefined();
    });
  it("calls an export a deliverable only if the viewer cleared it",
    async () => {
      for (const [viewer, want] of [[{}, true], [{ on: { question:
        "first-frame-stops-a-scroll", problemFound: true } }, false],
      [{ off: true }, false]] as const) {
        const r = await rig(ok, viewer);
        await storeDoc(r, "production-plan", 1, "signed-off", signed);
        await storeDoc(r, "rough-cut", 1, "signed-off", signed);
        await storeDoc(r, "grade-pass", 1, "draft");
        await storeDoc(r, "sound-pass", 1, "draft");
        const h = await r.run("film-editor", "video-deliverable");
        const a = await call(h, act(r.tl, "export", "key-export-1",
          { profile: "instagram.reel" }));
        const w = await call(h, waitOn(a.output.job));
        expect(w.output.deliverable).toBe(want);
        if (viewer.on) expect(w.output.viewerFound?.length).toBeGreaterThan(0);
      }
    });
  it("gates the composite act by what the plan declares", async () => {
    const declare = (d: string[]) => (b: any) => ({ ...b, piece:
      { ...b.piece, declares: d } });
    const r = await rig(ok);
    const comp = await r.run("film-editor", "composite-pass");
    expect(said(await call(comp, act(r.tl, "composite", "key-comp-01"))))
      .toMatch(/not-ready: the piece has no production-plan/);
    await storeDoc(r, "production-plan", 1, "signed-off", signed,
      CLIENT, false, declare(["piece-is-generated"]));
    expect(said(await call(comp, act(r.tl, "composite", "key-comp-01"))))
      .toMatch(/not-ready: the piece has no rough-cut/);
    await storeDoc(r, "rough-cut", 1, "in-review");
    expect(said(await call(comp, act(r.tl, "composite", "key-comp-01"))))
      .toMatch(/rough-cut is in-review/);
    await storeDoc(r, "rough-cut", 2, "signed-off", signed);
    expect(said(await call(comp, act(r.tl, "composite", "key-comp-01"))))
      .toMatch(/not planned: the production plan does not declare/);
    await storeDoc(r, "production-plan", 2, "signed-off", signed,
      CLIENT, false, declare(["piece-is-generated",
        "piece-needs-compositing"]));
    const a = await call(comp, act(r.tl, "composite", "key-comp-01"));
    expect(a.output.state).toBe("running");
  });
});
