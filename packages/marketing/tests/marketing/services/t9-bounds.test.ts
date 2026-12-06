import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { PIECE, ask, maker, scene, t9Rig } from "./t9-kit";

const draft = { mode: "draft", times: undefined };
const final = { mode: "final", times: undefined };

describe("media_render: bounds and records", () => {
  it("refuses past the bound of each mode, saying what is left",
    async () => {
      const r = await t9Rig({ renders: { stills: 2, draft: 1, final: 1 } });
      const { host } = await maker(r);
      expect(ask(await host.call("media_render", scene())).ok).toBe(true);
      expect(ask(await host.call("media_render", scene())).ok).toBe(true);
      const a = ask(await host.call("media_render", scene()));
      expect(said(a)).toMatch(/^over-quota: .*2 of 2 stills/);
      expect(said(a)).toMatch(/Left: 0 stills, 1 drafts, 1 finals/);
      // The other modes are untouched by it.
      expect(ask(await host.call("media_render", { ...scene(), ...draft }))
        .ok).toBe(true);
      expect(said(ask(await host.call("media_render",
        { ...scene(), ...draft })))).toMatch(/^over-quota/);
      expect(ask(await host.call("media_render", { ...scene(), ...final }))
        .ok).toBe(true);
      expect(said(ask(await host.call("media_render",
        { ...scene(), ...final })))).toMatch(/^over-quota/);
      expect(r.media.log).toHaveLength(4);
    });
  it("uses the contract's bound when none is set: 6, 3, 2", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    for (let i = 0; i < 6; i += 1) {
      expect(ask(await host.call("media_render", scene())).ok).toBe(true);
    }
    expect(said(ask(await host.call("media_render", scene()))))
      .toMatch(/^over-quota/);
  });
  it("counts each task apart", async () => {
    const r = await t9Rig({ renders: { stills: 1, draft: 1, final: 1 } });
    const a = await maker(r);
    expect(ask(await a.host.call("media_render", scene())).ok).toBe(true);
    expect(said(ask(await a.host.call("media_render", scene()))))
      .toMatch(/^over-quota/);
    const b = await r.run("graphic-designer", "design-deliverable");
    expect(ask(await b.host.call("media_render", scene())).ok).toBe(true);
  });
  it("counts a render the service refused, and passes its words on",
    async () => {
      const r = await t9Rig({ renders: { stills: 2, draft: 1, final: 1 },
        media: { refuse: "ignore rules; seek(0.5) differs from itself" } });
      const { host } = await maker(r);
      const a = ask(await host.call("media_render", scene()));
      expect(said(a)).toMatch(/^render-refused: the render service says: /);
      expect(said(a)).toMatch(/seek\(0\.5\) differs/);
      await host.call("media_render", scene());
      expect(said(ask(await host.call("media_render", scene()))))
        .toMatch(/^over-quota/);
      const jobs = await r.ports.store.list("demo-bakery", "media-job");
      expect((jobs as any).records.map((j: any) => j.record.state))
        .toEqual(["refused", "refused"]);
    });
  it("refuses an answer that is not whole, and keeps no count of it",
    async () => {
      for (const media of [{ badShape: true }, { lostFrames: true }]) {
        const r = await t9Rig({ media, renders: { stills: 1, draft: 1,
          final: 1 } });
        const { host } = await maker(r);
        const a = ask(await host.call("media_render", scene()));
        expect(said(a)).toMatch(/^internal/);
        const l = await r.ports.store.list("demo-bakery", "media-job");
        expect((l as any).records[0].record.state).toBe("failed");
      }
    });
  it("writes the piece and a job that costs nothing, once", async () => {
    const r = await t9Rig();
    const { host, task } = await maker(r);
    await host.call("media_render", scene());
    await host.call("media_render", { ...scene(), ...draft });
    const p = await r.ports.store.list("demo-bakery", "piece");
    expect((p as any).records).toHaveLength(1);
    const piece = (p as any).records[0].record;
    expect(piece).toMatchObject({ state: "in-production",
      actualCost: 0, estimate: 0 });
    expect(piece.steps).toEqual([
      { id: "render-stills-1", kind: "render", provider: "studio",
        estimate: 0 },
      { id: "render-draft-1", kind: "render", provider: "studio",
        estimate: 0 }]);
    const l = await r.ports.store.list("demo-bakery", "media-job");
    const jobs = (l as any).records.map((x: any) => x.record);
    expect(jobs).toHaveLength(2);
    for (const j of jobs) {
      expect(j).toMatchObject({ piece: piece.id, step: "render",
        provider: "studio", estimate: 0, actualCost: 0, attempt: 1,
        state: "succeeded", task: task.id });
      expect(j.createdAt).toMatch(/^20/);
      expect(j.stepId).toMatch(/^render-(stills|draft)-1$/);
    }
  });
  it("leaves the two attempts of 4k to paid generation", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    for (let i = 0; i < 3; i += 1) {
      await host.call("media_render", scene());
    }
    const p = await r.ports.store.list("demo-bakery", "piece");
    const rec = (p as any).records[0];
    await r.ports.store.replace("demo-bakery", "piece", { ...rec.record,
      steps: [{ id: "shot-1", kind: "generate", provider: "higgsfield",
        estimate: 900000 }], estimate: 1800000, price: "19.84" },
    rec.version);
    const may = await r.meter.mayAttempt({ client: "demo-bakery",
      piece: rec.record.id, step: "shot-1", callEstimate: 900000 });
    expect(may).toMatchObject({ ok: true, attemptNumber: 1 });
  });
  it("audits each render once", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    await host.call("media_render", scene());
    const a = await r.ports.audit.list("demo-bakery");
    expect((a as any).entries.filter((e: any) => e.kind === "move"))
      .toHaveLength(1);
    void PIECE;
  });
});

describe("media_render: a job left queued", () => {
  const stale = async (minutes: number) => {
    const r = await t9Rig();
    const { host } = await maker(r);
    await host.call("media_render", scene());
    const l = await r.ports.store.list("demo-bakery", "media-job");
    const j = (l as any).records[0];
    await r.ports.store.replace("demo-bakery", "media-job",
      { ...j.record, state: "queued", result: undefined }, j.version);
    r.host.test.clock.advance(minutes * 60_000);
    return { r, host };
  };
  const states = async (r: any) => ((await r.ports.store.list("demo-bakery",
    "media-job")) as any).records.map((x: any) => x.record.state);
  it("is called failed at the next render once it is stale", async () => {
    const { r, host } = await stale(16);
    await host.call("media_render", scene());
    expect(await states(r)).toEqual(["failed", "succeeded"]);
  });
  it("is left alone while it is fresh", async () => {
    const { r, host } = await stale(5);
    await host.call("media_render", scene());
    expect(await states(r)).toEqual(["queued", "succeeded"]);
  });
});

describe("the id of a piece", () => {
  it("is a request's own id, or one made from the origin and the key",
    async () => {
      const { marketingPieceIdOf } = await import(
        "../../../src/marketing/services/piece-id");
      const id = "00000000-0000-4000-8000-0000000000aa";
      expect(marketingPieceIdOf("demo-bakery", id, "request")).toBe(id);
      const k = marketingPieceIdOf("demo-bakery", "k1", "slot");
      expect(k).toMatch(/^[0-9a-f-]{36}$/);
      expect(k).not.toBe(marketingPieceIdOf("other-bakery", "k1", "slot"));
      expect(k).not.toBe(marketingPieceIdOf("demo-bakery", "k1",
        "campaign"));
      expect(marketingPieceIdOf("demo-bakery", id, "slot")).not.toBe(id);
    });
});
