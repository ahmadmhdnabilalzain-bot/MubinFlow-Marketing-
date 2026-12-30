// What the meeting tests share: a rig whose agents speak by script,
// a chair who calls a meeting, and a way to act as an attendee.
import type { MarketingTask } from "@payroll/contract";
import { marketingTalkHold, type MarketingScript }
  from "../../../src/marketing";
import { CLIENT, PERIOD, m2aRig, runFor } from "./m2a-kit";

export { CLIENT, PERIOD };
export type Rig = Awaited<ReturnType<typeof m2aRig>>;
export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output: any };

const TODAY = "2026-12-06";
export const ACTIONS = [
  { owner: "copywriter" as const, what: "Write three headlines",
    due: "2026-12-10" },
  { owner: "graphic-designer" as const, what: "Sketch the cover",
    due: "2026-12-12" },
];

/** `rounds`: how many the scripted chair opens before it closes. */
export type Play = { silentClose?: boolean; withhold?: boolean;
  rounds?: number };

/** A move of a talk, as the script makes it: the task says which. */
function talkMove(t: MarketingTask, o: Play):
  NonNullable<MarketingScript["calls"]>[number] | undefined {
  const id = /(?:consult|talk) "([^"]+)"/.exec(t.todo)?.[1];
  if (id === undefined || o.withhold === true) return undefined;
  return t.todo.includes("`talk_close` (talk")
    ? { tool: "talk_close", input: { client: CLIENT, talk: id,
      settled: true, words: "Agreed." } }
    : { tool: "consult_answer", input: { client: CLIENT, consult: id,
      answer: "Done as agreed." } };
}

/** The close tasks each scripted chair has answered. */
const closes = new WeakMap<Play, Set<string>>();

/** What each meeting task says, by step; the rest says nothing. */
export function speak(t: MarketingTask, o: Play = {}):
  MarketingScript | undefined {
  const c = CLIENT;
  const meeting = t.key as string;
  const usage = { inputTokens: 10, outputTokens: 5, cachedTokens: 0 };
  if (t.step === "meeting-r1" || t.step === "meeting-r2") {
    const n = t.step === "meeting-r1" ? 1 : 2;
    return { usage, actualCost: 100, calls: [
      { tool: "meeting_read", input: { client: c, meeting } },
      { tool: "meeting_contribute", input: { client: c, meeting,
        text: `${t.agent} round ${n}: words`,
        ideas: [`${t.agent} idea ${n}a`, `${t.agent} idea ${n}b`] } }] };
  }
  if (t.artifact === "consult" || t.step === "meeting-action") {
    const move = talkMove(t, o);
    return { usage, actualCost: 100, calls: move ? [move] : [] };
  }
  if (t.step === "meeting-close" && o.silentClose !== true) {
    const seen = closes.get(o)?.add(t.id) ?? new Set([t.id]);
    closes.set(o, seen);
    const more = seen.size < (o.rounds ?? 2);
    return { usage, actualCost: 100, calls: [
      { tool: "meeting_read", input: { client: c, meeting } },
      { tool: "meeting_close", input: { client: c, meeting, ...(more
        ? { decisions: [], actions: [], again: "The date is not set." }
        : { decisions: ["Go with the second route"],
          actions: ACTIONS }) } }] };
  }
  return { usage, actualCost: 100, calls: [] };
}

/** A rig whose meeting tasks speak, and whose walk takes meetings only. */
export const meetingRig = (maxRuns?: number, o: Play = {}) => {
  // a new rig counts its closes anew; the caller may still change `o`
  closes.delete(o);
  return m2aRig({ script: (t) => speak(t, o),
    orchestrator: { only: ["meeting-notes", "consult"],
      ...(maxRuns === undefined ? {} : { maxRuns }) } });
};

/** The chair calls an ideas session of three; the call's answer. */
export async function callIdeas(r: Rig, o: Record<string, unknown> = {}) {
  const { host } = await runFor(r, "creative-director", "start",
    "creative-brief");
  const a = ask(await host.call("meeting_call", { client: CLIENT,
    kind: "ideas", attendees: ["copywriter", "graphic-designer",
      "social-media-manager"], agenda: "Ideas for the Eid launch", ...o }));
  return { a, id: a.ok ? String(a.output.meeting) : "" };
}

/** The tasks of the client, by step. */
export async function tasksOf(r: Rig, step?: string) {
  const l = await r.ports.store.list(CLIENT, "task", (t) =>
    t.artifact === "meeting-notes" && (step === undefined
      || t.step === step));
  return l.ok ? l.records.map((x) => x.record) : [];
}

/** The tool host of an attendee, on their own task of a step. */
export async function actAs(r: Rig, agent: string, step: string) {
  const task = (await tasksOf(r, step)).find((t) => t.agent === agent);
  if (!task) throw new Error(`no ${step} task for ${agent}`);
  const live = { ...task, state: "running" as const };
  return r.tools.forRun({ client: CLIENT, agent: agent as never,
    task: live, step: { kind: "start", artifact: "meeting-notes",
      version: 1, period: PERIOD, by: agent as never, key: task.key! } });
}

/** The meeting record. */
export async function meetingOf(r: Rig, id: string) {
  const g = await r.ports.store.get(CLIENT, "meeting", id);
  if (!g.ok) throw new Error(g.message);
  return g.record;
}

export const walk = (r: Rig, o: Record<string, unknown> = {}) =>
  r.make(o).runClient({ client: CLIENT, period: PERIOD });
export { TODAY };

type Host = { call(n: string, i: unknown): Promise<unknown> };

export const talkOf = async (r: Rig, id: string) => {
  const g = await r.ports.store.get(CLIENT, "consult", id);
  if (!g.ok) throw new Error(g.message);
  return g.record;
};

export async function talksOf(r: Rig, channel: string) {
  const l = await r.ports.store.list(CLIENT, "consult", (c) =>
    c.channel === channel);
  return l.ok ? l.records.map((x) => x.record) : [];
}

export async function confirmed(r: Rig) {
  const l = await r.ports.store.list(CLIENT, "consult");
  return l.ok && l.records.length > 0
    && l.records.every((x) => x.record.state === "confirmed");
}

export const hold = (r: Rig) => marketingTalkHold(r.ports.store, CLIENT);

/** The host of the task where `agent` makes its next move of a talk. */
export async function moveOf(r: Rig, id: string, agent: string) {
  const c = await talkOf(r, id);
  const at = agent === c.asker ? c.askerTask : c.consultTask;
  const g = await r.ports.store.get(CLIENT, "task", at);
  if (!g.ok) throw new Error(`no task for ${agent}: ${g.message}`);
  const task = { ...g.record, state: "running" as const };
  if (task.agent !== agent) throw new Error(`task of ${task.agent}`);
  return { task, host: r.tools.forRun({ client: CLIENT,
    agent: agent as never, task, step: { kind: "start",
      artifact: task.artifact, version: task.version, period: PERIOD,
      by: agent as never, ...(task.key === undefined ? {}
        : { key: task.key }) } as never }) };
}

export const answer = async (r: Rig, id: string, by: string,
  text: string) => ask(await (await moveOf(r, id, by)).host.call(
  "consult_answer", { client: CLIENT, consult: id, answer: text,
    ...((await talkOf(r, id)).ruler === by ? { stands: true } : {}) }));

export const close = async (host: Host, id: string, settled: boolean,
  words = "Agreed.") => ask(await host.call("talk_close",
  { client: CLIENT, talk: id, settled, words }));

/** The chair's close, made by the test on the chair's own task. */
export async function closeMeeting(r: Rig, id: string,
  o: Record<string, unknown> = {}) {
  const host = await actAs(r, "creative-director", "meeting-close");
  return ask(await host.call("meeting_close", { client: CLIENT,
    meeting: id, decisions: ["Go with the second route"],
    actions: ACTIONS, ...o }));
}

/** Each attendee confirms the decisions, on its own task. */
export async function confirmDecisions(r: Rig, id: string,
  who?: string[]) {
  for (const t of await talksOf(r, "meeting-decisions")) {
    if (t.state !== "answered" || !t.id.startsWith(id)
      || (who && !who.includes(t.asker))) continue;
    const a = await close((await moveOf(r, t.id, t.asker)).host, t.id,
      true);
    if (!a.ok) throw new Error(a.message);
  }
}

export async function setTask(r: Rig, id: string,
  state: "failed" | "done") {
  const g = await r.ports.store.get(CLIENT, "task", id);
  if (!g.ok) throw new Error(g.message);
  await r.ports.store.replace(CLIENT, "task",
    { ...g.record, state }, g.version);
}
