// Every tool of the table that takes `used` rows and hands work in
// writes each row's confirmation as it files. The list is the table's
// own: a tool added with `used` fails here until it has a row.
import { MARKETING_TOOLS } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  CLIENT, PERIOD, m2aRig, runFor, storeDoc, submission, type M2aRig,
} from "./m2a-kit";
import { callIdeas, meetingRig, tasksOf, walk } from "./mt1-kit";

// made by none of the agents that hand in below
const DOC = "measurement-plan";
const WORDS = "I take its tone for my own work.";
const used = [{ ref: { artifact: DOC, version: 1 }, words: WORDS }];
type Ans = { ok: boolean; message?: string };

const signedDoc = (r: M2aRig) => storeDoc(r, DOC, 1, "signed-off",
  { signOff: { by: "account-manager", date: "2026-12-06" } });

/** The host of a task built from the signed plan. */
async function built(r: M2aRig, task: any, step: any) {
  await signedDoc(r);
  const got = await r.ports.store.get(CLIENT, "task", task.id);
  if (!got.ok) throw new Error(got.message);
  const next = { ...got.record, state: "running" as const,
    builtFrom: [{ artifact: DOC as never, version: 1 }] };
  await r.ports.store.replace(CLIENT, "task", next, got.version);
  const host = r.tools.forRun({ client: CLIENT, agent: next.agent,
    task: next, step });
  return { r, task: next, call: async (tool: string, input: object) =>
    await host.call(tool as never, input as never) as Ans };
}
async function doing(agent: string, kind: string, artifact: string,
  status?: string) {
  const r = await m2aRig();
  if (status) await storeDoc(r, artifact, 1, status);
  const { task, step } = await runFor(r, agent, kind, artifact);
  return built(r, task, step);
}
async function meeting(agent: string, step: string, maxRuns: number) {
  const r = await meetingRig(maxRuns);
  const { id } = await callIdeas(r);
  if (maxRuns > 0) await walk(r);
  const task = (await tasksOf(r, step)).find((t) => t.agent === agent)!;
  return { id, ...await built(r, task, { kind: "start",
    artifact: "meeting-notes", version: 1, period: PERIOD, by: agent,
    key: task.key }) };
}
const submit = () => doing("marketing-strategist", "start",
  "research-dossier");
const draft = () => submission("research-dossier", 1, "draft");

const HAND_IN: Record<string, () => Promise<[Ans, M2aRig]>> = {
  artifact_submit: async () => {
    const h = await submit();
    return [await h.call("artifact_submit", { ...draft(), used }), h.r];
  },
  artifact_patch: async () => {
    const h = await submit();
    const d = draft();
    await h.call("artifact_check", d);
    const [field, value] = Object.entries(d.document.body)[0]!;
    return [await h.call("artifact_patch", { client: CLIENT,
      artifact: "research-dossier", then: "submit", as: "draft",
      patches: [{ path: field, value }], used }), h.r];
  },
  review_record: async () => {
    const h = await doing("quality-reviewer", "review", "proposal-draft",
      "in-review");
    return [await h.call("review_record", { client: CLIENT, used,
      ref: { artifact: "proposal-draft", version: 1 } }), h.r];
  },
  signoff_decide: async () => {
    const h = await doing("account-manager", "sign-off",
      "assessment-social", "in-review");
    return [await h.call("signoff_decide", { client: CLIENT, used,
      ref: { artifact: "assessment-social", version: 1 },
      kind: "sign-off", decision: "pass", openItems: [] }), h.r];
  },
  release_request: async () => {
    const h = await doing("account-manager", "show", "client-update",
      "draft");
    return [await h.call("release_request", { client: CLIENT, used,
      action: "send-client-update", summary: "Here is the update",
      ref: { artifact: "client-update", version: 1 } }), h.r];
  },
  task_update: async () => {
    const h = await doing("copywriter", "start", "copy-deliverable");
    return [await h.call("task_update", { client: CLIENT, used,
      task: h.task.id, status: "done" }), h.r];
  },
  meeting_contribute: async () => {
    const h = await meeting("copywriter", "meeting-r1", 0);
    return [await h.call("meeting_contribute", { client: CLIENT, used,
      meeting: h.id, text: "Gold and dates." }), h.r];
  },
  meeting_close: async () => {
    const h = await meeting("creative-director", "meeting-close", 6);
    return [await h.call("meeting_close", { client: CLIENT, used,
      meeting: h.id, decisions: ["Go with it"], actions: [] }), h.r];
  },
};
/** Takes `used` and files nothing, so it confirms nothing. */
const DRY = ["artifact_check"];

/** True where any form of the input has a `used` field. */
const hasUsed = (s: any): boolean => "used" in (s.shape ?? {})
  || [...s.options ?? [], s.in, s.out].some((x) => x && hasUsed(x));
const takesUsed = Object.entries(MARKETING_TOOLS)
  .filter(([, t]) => hasUsed(t.input)).map(([name]) => name);
const state = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over" && c.ref?.artifact === DOC);
  return l.ok ? l.records.map((x) => [x.record.state,
    x.record.turns!.at(-1)!.text]) : l.message;
};

describe("every tool that hands in with `used` rows", () => {
  it("is each listed here", () => {
    expect([...Object.keys(HAND_IN), ...DRY].sort())
      .toEqual([...takesUsed].sort());
  });
  it.each(takesUsed.filter((t) => !DRY.includes(t)))(
    "%s writes its confirmation", async (tool) => {
      const [answer, r] = await HAND_IN[tool]!();
      expect(answer.message ?? "").toBe("");
      expect(await state(r)).toContainEqual(["confirmed", WORDS]);
    }, 60_000);
});
