import { describe, expect, it } from "vitest";
import { MarketingAgentRun, type MarketingTask } from "@payroll/contract";
import type {
  MarketingMedia, MarketingRunner, MarketingToolHost, MarketingViewer,
} from "../../../src/marketing";
import { fx } from "../kit";

const A = "demo-bakery";

/** What a runner test needs: the runner, a task it has a script for,
 * and the number of tool calls that script plays. */
export type RunnerRig = {
  runner: MarketingRunner; task: MarketingTask; calls: number;
  unscripted: MarketingTask;
};

/** A tool host that records each call and answers as told. */
export function toolHost(refuseAt = -1) {
  const seen: { name: string; input: unknown }[] = [];
  const tools: MarketingToolHost = {
    call: async (name, input) => {
      seen.push({ name, input });
      return seen.length - 1 === refuseAt
        ? { ok: false, code: "refused", message: "not allowed" }
        : { ok: true, output: { done: true } };
    },
  };
  return { tools, seen };
}

/** Every Runner must pass these. */
export function runnerContract(make: () => Promise<RunnerRig>) {
  describe("runner contract", () => {
    it("runs the agent on the task and reports a valid run", async () => {
      const { runner, task, calls } = await make();
      const h = toolHost();
      const r = (await runner.run(A, { task, tools: h.tools })) as any;
      expect(MarketingAgentRun.safeParse(r.run).success).toBe(true);
      expect(r.run).toMatchObject({ client: A, task: task.id,
        agent: task.agent, state: "done" });
      expect(h.seen).toHaveLength(calls);
    });
    it("reports usage and cost", async () => {
      const { runner, task } = await make();
      const r = (await runner.run(A, { task, tools: toolHost().tools })) as any;
      expect(r.run.usage.inputTokens).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(r.run.actualCost)).toBe(true);
    });
    it("ends a run as failed when a tool refuses, and says which",
      async () => {
        const { runner, task } = await make();
        const h = toolHost(0);
        const r = (await runner.run(A, { task, tools: h.tools })) as any;
        expect(r.run.state).toBe("failed");
        expect(r.run.errorData).toContain("refused");
        expect(h.seen).toHaveLength(1);
      });
    it("refuses another client's task and an invalid one", async () => {
      const { runner, task } = await make();
      expect(await runner.run("demo-cafe", { task,
        tools: toolHost().tools }))
        .toMatchObject({ ok: false, code: "client-mismatch" });
      expect(await runner.run(A, { task: { ...task, id: "x" } as never,
        tools: toolHost().tools }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
    it("refuses a task it has no script for", async () => {
      const { runner, unscripted } = await make();
      expect(await runner.run(A, { task: unscripted,
        tools: toolHost().tools }))
        .toMatchObject({ ok: false, code: "no-script" });
    });
  });
}

/** The Media and Viewer ports, off: every call is `not-connected`. */
export function mediaViewerOffContract(make: () => Promise<{
  media: MarketingMedia; viewer: MarketingViewer;
}>) {
  describe("media and viewer contract (off)", () => {
    it("refuses every call with not-connected", async () => {
      const { media, viewer } = await make();
      const req = { piece: fx("piece").id, step: "generate" as const,
        stepId: "shot-1-gen", component: "shot", kind: "video" as never,
        provider: "p", model: "m", requestSheet: "a/b.txt",
        asked: { format: "mp4" as const } };
      const calls = [
        media.analyse(A, "a/b.mp4"),
        media.render(A, { piece: req.piece, sheet: "a/b.txt",
          profile: { format: "png" } }),
        media.estimate(A, req), media.generate(A, req),
        viewer.watch(A, "a/b.mp4"), viewer.listen(A, "a/b.mp3"),
      ];
      for (const r of await Promise.all(calls)) {
        expect(r).toMatchObject({ ok: false, code: "not-connected" });
      }
    });
  });
}
