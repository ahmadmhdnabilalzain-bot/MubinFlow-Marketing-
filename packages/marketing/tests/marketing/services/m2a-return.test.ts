import { describe, expect, it } from "vitest";
import { change } from "../change-parts";
import type { MarketingTask } from "@payroll/contract";
import {
  marketingEnsureTask,
} from "../../../src/marketing/services/orchestrator-tasks";
import {
  CLIENT, PERIOD, answersOf, m2aRig, scriptOf, stateOf, submission,
  onFile, walkAll,
} from "./m2a-kit";

const ART = "access-checklist";
const BG = "brand-guidelines";
const OWNER = "client-onboarding";

/** The agent as it behaved live: it submits exactly the version its
 * task names, and reads no further than the task's words. */
function named(t: MarketingTask) {
  const m = /as version (\d+)/.exec(t.todo);
  return m ? Number(m[1]) : t.version;
}

function literal(t: MarketingTask, more: (t: MarketingTask) =>
  ReturnType<typeof scriptOf> | undefined) {
  const first = more(t);
  if (first) return first;
  if (t.step !== "submit") return scriptOf(t);
  return { ...scriptOf(t), calls: [{ tool: "artifact_submit" as const,
    input: onFile(t, t.artifact, submission(t.artifact, named(t),
      "for-review", CLIENT, false, answersOf(t.todo))) }] };
}

const send = (t: MarketingTask, items: string[]) => ({ calls: [{
  tool: "signoff_decide" as const, input: { client: CLIENT,
    ref: { artifact: t.artifact, version: t.version }, kind: "sign-off",
    decision: "return", openItems: items.map((item) => ({ item,
      change: change(item),
      owner: OWNER })) } }] });

async function tasksOf(r: Awaited<ReturnType<typeof m2aRig>>,
  art = ART) {
  const l = await r.ports.store.list(CLIENT, "task", (t) =>
    t.artifact === art && t.step === "submit");
  return l.ok ? l.records.map((x) => x.record) : [];
}

describe("a returned document is revised as the next version", () => {
  it("signer returns v1: the task names v2 and the walk goes on",
    async () => {
      let done = false;
      const r = await m2aRig({ script: (t) => literal(t, (x) => {
        if (x.step !== "sign-off" || x.artifact !== ART || done) return;
        done = true;
        return send(x, ["Add the ad account"]);
      }) });
      await walkAll(r);
      const [task] = await tasksOf(r);
      expect(task!.version).toBe(1);
      expect(task!.todo).toMatch(/as version 2/);
      expect(task!.todo).toMatch(/Add the ad account/);
      expect(task!.todo).toMatch(/returned/);
      expect(task!.state).not.toBe("blocked");
      const docs = await stateOf(r);
      expect(docs).toContain(`${ART}@1 changes-requested`);
      expect(docs).toContain(`${ART}@2 released`);
    }, 120_000);

  it("a reviewer's change is written into the revision's task",
    async () => {
      let asked = false;
      let done = false;
      const r = await m2aRig({ script: (t) => literal(t, (x) => {
        const mine = x.artifact === BG && x.version === 1;
        if (x.step === "review" && mine && !asked) {
          asked = true;
          return { calls: [{ tool: "review_record" as const, input: {
            client: CLIENT, ref: { artifact: BG, version: 1 },
            points: [{ id: "bg-1", ...change("Name the login owner"),
              rule: "the brand guidelines name who logs in",
              kind: "blocking", ground: "fact" }] } }] };
        }
        if (x.step === "sign-off" && mine && !done) {
          done = true;
          return send(x, ["Say who logs in"]);
        }
        return undefined;
      }) });
      await walkAll(r);
      const [task] = await tasksOf(r, BG);
      expect(asked).toBe(true);
      expect(task!.todo).toMatch(/as version 2/);
      expect(task!.todo).toMatch(/Name the login owner/);
      expect(await stateOf(r)).toContain(`${BG}@2 signed-off`);
    }, 120_000);
});

describe("a piece document is revised as its own next version", () => {
  const doc = (key: string, item: string) => ({ key, period: PERIOD,
    client: CLIENT, body: {}, envelope: { artifact: "copy-deliverable",
      version: 1, status: "changes-requested", reviews: [],
      openItems: [{ item, owner: "copywriter" }] } });
  it("names the next version and carries its own key's items",
    async () => {
      const r = await m2aRig();
      const view = { client: CLIENT, period: PERIOD, have: [],
        docs: [doc("post-a", "Fix A"), doc("post-b", "Fix B")] };
      const step = { kind: "submit", artifact: "copy-deliverable",
        version: 1, period: PERIOD, by: "copywriter", key: "post-b" };
      const out = await marketingEnsureTask(r.ports.store, CLIENT,
        step as never, view as never, "2026-12-06T09:00:00.000Z");
      const todo = out.ok && out.outcome.kind === "run"
        ? out.outcome.task.todo : "";
      expect(todo).toMatch(/as version 2/);
      expect(todo).toMatch(/Fix B/);
      expect(todo).not.toMatch(/Fix A/);
    });
});
