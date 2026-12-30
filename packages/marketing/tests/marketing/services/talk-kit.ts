// The moves of a talk through the tool host, for the talk tests.
import { KIT_ORDER } from "./yes-kit";
import { expect } from "vitest";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";

export type Rig = Awaited<ReturnType<typeof m2aRig>>;
export type Ans = { ok: boolean; message: string; output?: any };
export const call = async (h: { call(n: string, i: unknown): Promise<unknown> },
  tool: string, more: object = {}) =>
  (await h.call(tool, { client: CLIENT, ...more })) as Ans;
export const Q = "Which tone suits a Ramadan offer?";

export const talkOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "consult", id);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** The host of the task where `agent` makes its next move of a talk. */
export async function moveOf(r: Rig, id: string, agent: string) {
  const c = await talkOf(r, id);
  const at = agent === c.asker ? c.askerTask : c.consultTask;
  const t = await r.ports.store.get(CLIENT, "task", at);
  if (!t.ok) throw new Error(`no task for ${agent}: ${t.message}`);
  expect(t.record.agent).toBe(agent);
  return { task: t.record, host: r.tools.forRun({ client: CLIENT,
    agent: agent as never, task: t.record, step: { kind: "start",
      artifact: t.record.artifact, version: 1, by: agent } as never }) };
}
export const answer = async (r: Rig, id: string, by: string, text: string) =>
  call((await moveOf(r, id, by)).host, "consult_answer",
    // a manager's ruling says whether the work stands
    { consult: id, answer: text,
      ...((await talkOf(r, id)).ruler === by ? { stands: true } : {}) });
export const close = async (r: Rig, id: string, by: string, settled: boolean,
  words = "I go on warm.") => call((await moveOf(r, id, by)).host,
  "talk_close", { talk: id, settled, words });
export const done = (h: Awaited<ReturnType<typeof runFor>>) =>
  call(h.host, "task_update", { task: h.task.id, status: "done" });

export async function asked(r: Rig, ref?: object) {
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  const a = await call(h.host, "consult", { to: "marketing-strategist",
    question: Q, ...(ref ? { ref } : {}) });
  expect(a.ok, a.message).toBe(true);
  return { h, id: a.output.consult as string };
}

/** An order on file, so a record may name its job number. */
export async function order(r: Rig, number: string) {
  const made = await r.ports.store.create(CLIENT, "job", { client: CLIENT,
    number, n: Number(number.slice(-3)), kind: "website", title: "Order",
    order: KIT_ORDER, openedBy: { kind: "system", id: "test" },
    openedAt: "2026-12-01T00:00:00Z" });
  expect(made.ok, made.ok ? "" : made.message).toBe(true);
  await signedBrief(r, number);
}

/** The order's signed brief: a ruling about an order reads it. */
export async function signedBrief(r: Rig, jobNumber: string) {
  const l = await r.ports.store.list(CLIENT, "document", (d) =>
    d.envelope.artifact === "client-brief");
  const brief = l.ok ? l.records[0]?.record : undefined;
  if (!brief) throw new Error("the rig has no client brief");
  const w = await r.ports.store.create(CLIENT, "document",
    { ...brief, jobNumber });
  expect(w.ok, w.ok ? "" : w.message).toBe(true);
}
