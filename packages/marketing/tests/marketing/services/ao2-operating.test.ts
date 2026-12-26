import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import {
  marketingCapacityRows, marketingPeriodBefore,
} from "../../../src/marketing/services/capacity";

type Ans = { ok: boolean; message: string; output?: any };
const ask = (a: unknown) => a as Ans;
type Rig = Awaited<ReturnType<typeof m2aRig>>;
const row = (agent: string, period: string, n = 0) => ({ client: CLIENT,
  task: `t${agent}${period}${n}`, agent, artifact: "copy-deliverable",
  kind: "work", jobRef: null, period, runs: 2, cost: 1000,
  startedAt: "2026-12-01T00:00:00Z", endedAt: "2026-12-02T00:00:00Z" });
const read = (h: any, kind: string, more: object = {}) =>
  h.host.call("artifact_read", { client: CLIENT, artifact: "usage-report",
    part: { kind, ...more } });
const upd = (h: any, task: string, more: object) =>
  h.host.call("task_update", { client: CLIENT, task, ...more });

describe("capacity view", () => {
  it("sums two periods, counts open, flags over twice the average", () => {
    const rows = [row("copywriter", "2026-10-31-31d", 1),
      row("copywriter", "2026-10-31-31d", 2), row("copywriter",
        "2026-12-01-31d", 3),
      row("graphic-designer", "2026-12-01-31d", 4)] as never;
    const open = new Map([["copywriter", { open: 4, blocked: 1 }],
      ["graphic-designer", { open: 1, blocked: 0 }],
      ["seo-specialist", { open: 3, blocked: 0 }]]);
    const v = marketingCapacityRows(rows, "2026-12-01-31d", open);
    const c = v.find((x) => x.agent === "copywriter")!;
    expect(c).toMatchObject({ open: 4, blocked: 1, average: 1.5,
      flag: true, current: { tasks: 1, runs: 2, cost: 1000 },
      last: { tasks: 2, runs: 4, cost: 2000 } });
    expect(v.find((x) => x.agent === "graphic-designer")!.flag)
      .toBe(false);
    // No history: shown, not flagged.
    expect(v.find((x) => x.agent === "seo-specialist"))
      .toMatchObject({ average: 0, flag: false, open: 3 });
    expect(marketingPeriodBefore("2026-12-01-31d")).toBe("2026-10-31-31d");
    expect(marketingPeriodBefore("2026-12")).toBe("2026-12");
  });
  it("is read by the operations manager only", async () => {
    const r = await m2aRig();
    await runFor(r, "copywriter", "start", "copy-deliverable");
    const ops = await runFor(r, "operations-manager", "start", "usage-report");
    const a = ask(await read(ops, "capacity"));
    expect(a.ok).toBe(true);
    expect(a.output.part).toBe("capacity");
    expect(a.output.last).toBe("2026-10-31-31d");
    expect(a.output.rows.find((x: any) => x.agent === "copywriter").open)
      .toBe(1);
    for (const who of ["project-manager", "copywriter"]) {
      const h = await runFor(r, who, "start", who === "copywriter"
        ? "copy-deliverable" : "project-plan");
      expect(ask(await read(h, "capacity")).ok).toBe(false);
    }
  });
});

describe("hot list for agents", () => {
  async function seen(r: Rig, who: string, art: string) {
    const h = await runFor(r, who, "start", art);
    return ask(await read(h, "hot-list"));
  }
  it("is given to the three planning roles, and refused to others",
    async () => {
      const r = await m2aRig();
      for (const [who, art] of [["project-manager", "project-plan"],
        ["account-manager", "status-report"],
        ["operations-manager", "usage-report"]]) {
        const a = await seen(r, who!, art!);
        expect(a.ok).toBe(true);
        expect(a.output.part).toBe("hot-list");
        expect(a.output.rows.length).toBeGreaterThan(0);
      }
      expect((await seen(r, "copywriter", "copy-deliverable")).ok)
        .toBe(false);
    });
});

describe("cancelled tasks", () => {
  it("are cancelled by the project manager, with a reason", async () => {
    const r = await m2aRig();
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    const pm = await runFor(r, "project-manager", "start", "project-plan");
    expect(ask(await upd(pm, w.task.id, { status: "cancelled" })).ok)
      .toBe(false);
    const a = ask(await upd(pm, w.task.id, { status: "cancelled",
      note: "Client dropped the campaign" }));
    expect(a.ok).toBe(true);
    const t = await r.ports.store.get(CLIENT, "task", w.task.id);
    expect(t.ok && t.record).toMatchObject({ state: "cancelled",
      blockedNote: "Client dropped the campaign" });
    const hot = ask(await read(pm, "hot-list"));
    expect(hot.output.rows.map((x: any) => x.task))
      .not.toContain(w.task.id);
  });
  it("are cancelled by no maker, and never for another's by a maker",
    async () => {
      const r = await m2aRig();
      const w = await runFor(r, "copywriter", "start", "copy-deliverable");
      const d = await runFor(r, "graphic-designer", "start",
        "design-deliverable");
      expect(ask(await upd(w, d.task.id, { status: "cancelled",
        note: "no" })).ok).toBe(false);
      expect(ask(await upd(w, w.task.id, { status: "cancelled",
        note: "no" })).ok).toBe(false);
    });
  it("cannot be reopened, and book no effort", async () => {
    const r = await m2aRig();
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    const ops = await runFor(r, "operations-manager", "start",
      "usage-report");
    await upd(ops, w.task.id, { status: "cancelled", note: "Dropped" });
    for (const status of ["started", "done"]) {
      expect(ask(await upd(w, w.task.id, { status })).ok).toBe(false);
    }
    expect(ask(await upd(ops, w.task.id, { status: "cancelled",
      note: "again" })).ok).toBe(false);
    const e = await r.ports.store.list(CLIENT, "effort");
    expect(e.ok && e.records.length).toBe(0);
  });
  it("is refused for a task already done", async () => {
    const r = await m2aRig();
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    await upd(w, w.task.id, { status: "done" });
    const pm = await runFor(r, "project-manager", "start", "project-plan");
    expect(ask(await upd(pm, w.task.id, { status: "cancelled",
      note: "late" })).ok).toBe(false);
  });
});

describe("consult job reference", () => {
  async function answered(r: Rig, ref?: unknown) {
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    const c = ask(await w.host.call("consult", { client: CLIENT,
      to: "marketing-strategist", question: "Which tone?",
      ...(ref === undefined ? {} : { ref }) }));
    expect(c.ok).toBe(true);
    const rec = await r.ports.store.get(CLIENT, "consult",
      c.output.consult);
    if (!rec.ok) throw new Error("no consult");
    const task = await r.ports.store.get(CLIENT, "task",
      rec.record.consultTask);
    if (!task.ok) throw new Error("no task");
    const h = r.tools.forRun({ client: CLIENT, agent: "marketing-strategist",
      task: task.record, step: { kind: "start", artifact: "consult",
        version: 1, key: c.output.consult, by: "marketing-strategist" } as
        never });
    const a = ask(await h.call("consult_answer", { client: CLIENT,
      consult: c.output.consult, answer: "Warm." }));
    expect(a.ok).toBe(true);
    const e = await r.ports.store.get(CLIENT, "effort", task.record.id);
    return { rec: rec.record, effort: e.ok ? e.record : null,
      asker: w.task };
  }
  it("books a work request id as the colleague's job", async () => {
    const r = await m2aRig();
    const x = await answered(r, "wr-2026-12-ramadan");
    expect(x.rec.jobRef).toBe("wr-2026-12-ramadan");
    expect(x.effort).toMatchObject({ kind: "consult",
      jobRef: "wr-2026-12-ramadan", agent: "marketing-strategist" });
  });
  it("books artifact@version, as text and as an object", async () => {
    const r = await m2aRig();
    const x = await answered(r, "copy-deliverable@2");
    expect(x.rec.ref).toEqual({ artifact: "copy-deliverable", version: 2 });
    expect(x.effort?.jobRef).toBe("copy-deliverable@2");
    const y = await answered(await m2aRig(), { artifact:
      "content-calendar", version: 1 });
    expect(y.effort?.jobRef).toBe("content-calendar@1");
  });
  it("refuses a reference that is neither", async () => {
    const r = await m2aRig();
    const w = await runFor(r, "copywriter", "start", "copy-deliverable");
    const c = ask(await w.host.call("consult", { client: CLIENT,
      to: "marketing-strategist", question: "Which?", ref: "two words" }));
    expect(c.ok).toBe(false);
  });
});
