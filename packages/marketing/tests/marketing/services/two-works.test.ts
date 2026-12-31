// A piece's id is its slot and comes again in another job or month, and
// a key is the agent's own word: a second order with both is never
// handed the first order's film or picture.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingKeyedId, marketingMemoryFinishJobs,
  marketingScriptedClassifier, marketingTaskId, marketingTodoOf,
  type FinishRunner,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingToolHost } from "./pointed-host";
import { CLIENT, PERIOD, m2aRig, said, storeDoc } from "./m2a-kit";
import { ask, make, mkRig } from "./mk-kit";

const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };
const J1 = "C-0001-J001", J2 = "C-0001-J002";

const taskOf = (agent: string, artifact: string, jobNumber: string,
  createdAt = "2026-12-06T09:00:00.000Z") => {
  const step = { kind: "start", artifact, version: 1, period: PERIOD,
    by: agent, key: "k1" } as MarketingStep;
  const task = { id: marketingKeyedId(jobNumber, marketingTaskId(CLIENT, step)),
    client: CLIENT, agent: agent as never, artifact: artifact as never,
    step: "start" as const, version: 1, key: "k1",
    todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
    jobNumber, state: "running" as const, createdAt };
  return { client: CLIENT, agent: agent as never, task, step };
};

describe("two works that share a piece id and a key", () => {
  it("each has its own film job and its own record", async () => {
    const r = await m2aRig();
    let n = 0;
    const runner: FinishRunner = async (q) => ({ ok: true, out: {
      frames: [], measures: {}, device: "cpu", machineMs: 1,
      file: `${q.client}/media/film-${++n}.mp4` } });
    const flagger = marketingFlagger({ ...r.ports,
      classifier: marketingScriptedClassifier(() => undefined) });
    const tools = marketingToolHost(r.ports, flagger,
      { finish: { runner, jobs: marketingMemoryFinishJobs() } });
    const tl = await r.ports.files.put(CLIENT, { purpose: "other",
      extension: "json", bytes: new TextEncoder().encode("{}") });
    if (!tl.ok) throw new Error(tl.message);
    await storeDoc(r, "production-plan", 1, "signed-off", signed);
    const editor = (job: string) => tools.forRun(
      taskOf("film-editor", "rough-cut", job));
    const call = async (job: string, x: object): Promise<any> =>
      editor(job).call("film_finish" as never, { client: CLIENT,
        piece: "k1", ...x } as never);
    const conform = { act: "conform", key: "key-conf-01",
      timeline: tl.ref };
    const a = await call(J1, conform);
    await call(J1, { act: "wait", job: a.output.job });
    const b = await call(J2, conform);
    expect(b.output).toMatchObject({ replayed: false });
    expect(b.output.job).not.toBe(a.output.job);
    const w = await call(J2, { act: "wait", job: b.output.job });
    expect(w.output.file).toMatch(/film-2/);
    expect(said(await call(J2, { act: "wait", job: a.output.job })))
      .toMatch(/no such job/);
    const l = await r.ports.store.list(CLIENT, "finishing-act",
      () => true);
    expect(l.ok && l.records.map((x) => x.record.file).sort())
      .toEqual([expect.stringMatching(/film-1/),
        expect.stringMatching(/film-2/)]);
  });

  it("a second order is not handed the first order's picture",
    async () => {
      const r = await mkRig();
      const h = (job: string) => r.tools.forRun(taskOf(
        "generation-specialist", "generation-plan", job));
      const still = make("still-one", "key-still-1");
      const a = ask(await h(J1).call("media_make", still));
      const again = ask(await h(J1).call("media_make", still));
      expect(again.output).toMatchObject({ replayed: true });
      // order 2's piece key is its own once order 1 has named it
      await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
        number: "C-0001", strict: false,
        createdAt: "2026-12-01T09:00:00Z" } as never);
      for (const [n, number] of [[1, J1], [2, J2]] as const) {
        await r.ports.store.create(CLIENT, "job", { client: CLIENT, number,
          n, kind: "website", title: "Website",
          openedBy: { kind: "client", id: "u1" },
          openedAt: "2026-12-01T09:00:00Z" } as never);
      }
      const plans = await r.ports.store.list(CLIENT, "document",
        (d) => d.envelope.artifact === "generation-plan");
      if (!plans.ok) throw new Error(plans.message);
      for (const jobNumber of [J1, J2]) {
        const w = await r.ports.store.create(CLIENT, "document",
          { ...plans.records[0]!.record, jobNumber });
        expect(w.ok ? "" : w.message).toBe("");
      }
      const b = ask(await h(J2).call("media_make", still));
      expect(b).toMatchObject({ ok: true,
        output: { replayed: false } });
      expect(b.output.file).not.toBe(a.output.file);
      expect(a.output.replayed).toBe(false);
    });

  it("an attempt kept under the bare key is its own task's alone",
    async () => {
      const r = await mkRig();
      await r.attempts.claim({ client: CLIENT, piece: "k1",
        asset: "still-one", attempt: 1, kind: "image", key: "key-still-1",
        provider: "p", model: "m", prompt: "x", seed: 1, estimate: 1,
        cost: 1, state: "made", at: "2026-12-06T10:00:00.000Z" });
      const still = make("still-one", "key-still-1");
      const own = ask(await r.tools.forRun(taskOf("generation-specialist",
        "generation-plan", J1)).call("media_make", still));
      expect(own.output).toMatchObject({ replayed: true });
      const later = ask(await r.tools.forRun(taskOf(
        "generation-specialist", "generation-plan", J2,
        "2026-12-07T09:00:00.000Z")).call("media_make", still));
      expect(later.output?.replayed).not.toBe(true);
    });
});
