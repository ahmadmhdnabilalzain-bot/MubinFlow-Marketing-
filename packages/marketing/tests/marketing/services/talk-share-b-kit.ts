// Shared by the tests of the review point, override and return talks:
// a strategy under review, and the real tool host driven seat by seat.
import { change } from "../change-parts";
import { marketingTalkHold } from "../../../src/marketing";
import { marketingToolHost } from "./pointed-host";
import {
  CLIENT, docOf, m2aRig, runFor, storeDoc, submission,
} from "./m2a-kit";

export const ART = "marketing-strategy";
export const MAKER = "marketing-strategist";
export const REVIEWER = "creative-director";
export const SIGNER = "account-manager";
export const REF = (v: number) => ({ artifact: ART, version: v });

export type Rig = Awaited<ReturnType<typeof rigB>>;
export type Ans = { ok: boolean; code?: string; message: string;
  output?: any };

export async function rigB() {
  const r = await m2aRig();
  await storeDoc(r, ART, 1, "in-review", {}, CLIENT, true);
  return { ...r, tools: marketingToolHost(r.ports, r.flagger,
    { answerChars: 10_000_000 }) };
}

/** Marks the stored strategy major, so the approver is asked. */
export async function major(r: Rig) {
  const g = (await docOf(r, ART, 1))!;
  await r.ports.store.replace(CLIENT, "document",
    { ...g.record, major: true }, g.version);
}

/** The run of `agent` on a lifecycle step of the strategy. */
export async function seat(r: Rig, agent: string, kind: string,
  version: number) {
  const h = await runFor(r as never, agent, kind, ART, version);
  return async (tool: string, more: object = {}) =>
    (await h.host.call(tool as never, tool === "artifact_submit" ? more
      : { client: CLIENT, ...more })) as Ans;
}

export const note = (id: string, words = `Note ${id}.`) =>
  ({ id, ...change(words), rule: "the checklist line",
    kind: "note" as const });
export const block = (id: string, words = `Fix ${id}.`) =>
  ({ id, ...change(words), rule: "the checklist line",
    kind: "blocking" as const, ground: "fact" as const });

export async function review(r: Rig, v: number, more: object) {
  const call = await seat(r, REVIEWER, "review", v);
  return call("review_record", { ref: REF(v), ...more });
}

export async function decide(r: Rig, v: number, decision: "pass"
  | "return", more: { items?: (string | { item: string;
    point: string })[]; closes?: object[] } = {}, by = SIGNER) {
  const call = await seat(r, by, "sign-off", v);
  return call("signoff_decide", { ref: REF(v), kind: "sign-off",
    decision, openItems: (more.items ?? []).map((i) => {
      const o = typeof i === "string" ? { item: i } : i;
      return { owner: MAKER, due: "2026-12-20", ...o,
        ...(decision === "return" ? { change: change(o.item) } : {}) };
    }),
    ...(more.closes ? { closes: more.closes } : {}) });
}

/** The maker's next version, answering the points named. */
export async function revise(r: Rig, v: number, points: string[]) {
  const call = await seat(r, MAKER, "submit", v - 1);
  return call("artifact_submit", submission(ART, v, "for-review", CLIENT,
    true, points.map((point) => ({ point, done: `Did ${point}.` }))));
}

export async function talks(r: Rig, channel: string) {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === channel);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
}

export const hold = (r: Rig) => marketingTalkHold(r.ports.store, CLIENT);

export const docOfB = async (r: Rig, v: number) =>
  (await docOf(r, ART, v))!;

export const statusOf = async (r: Rig, v: number) =>
  (await docOf(r, ART, v))!.record.envelope.status;

/** The host of the task where `agent` makes its next move of a talk. */
export async function moveOf(r: Rig, talk: string, agent: string) {
  const c = await r.ports.store.get(CLIENT, "consult", talk);
  if (!c.ok) throw new Error(c.message);
  const at = agent === c.record.asker ? c.record.askerTask
    : c.record.consultTask;
  const t = await r.ports.store.get(CLIENT, "task", at);
  if (!t.ok) throw new Error(`no task for ${agent}: ${t.message}`);
  const host = r.tools.forRun({ client: CLIENT, agent: agent as never,
    task: t.record, step: { kind: "start", artifact: "consult",
      version: t.record.version, by: agent } as never });
  return { task: t.record, call: async (tool: string, more: object = {}) =>
    (await host.call(tool as never,
      { client: CLIENT, ...more })) as Ans };
}
