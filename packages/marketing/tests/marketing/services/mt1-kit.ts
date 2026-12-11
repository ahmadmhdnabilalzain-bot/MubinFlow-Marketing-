// What the meeting tests share: a rig whose agents speak by script,
// a chair who calls a meeting, and a way to act as an attendee.
import type { MarketingTask } from "@payroll/contract";
import type { MarketingScript } from "../../../src/marketing";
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

/** What each meeting task says, by step; the rest says nothing. */
export function speak(t: MarketingTask): MarketingScript | undefined {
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
  if (t.step === "meeting-close") {
    return { usage, actualCost: 100, calls: [
      { tool: "meeting_read", input: { client: c, meeting } },
      { tool: "meeting_close", input: { client: c, meeting,
        decisions: ["Go with the second route"], actions: ACTIONS,
        dissent: [{ attendee: "copywriter", why: "Prefers the first" }] },
      }] };
  }
  return { usage, actualCost: 100, calls: [] };
}

/** A rig whose meeting tasks speak, and whose walk takes meetings only. */
export const meetingRig = (maxRuns?: number) => m2aRig({ script: speak,
  orchestrator: { only: ["meeting-notes"],
    ...(maxRuns === undefined ? {} : { maxRuns }) } });

/** The chair calls an ideas session of three; the call's answer. */
export async function callIdeas(r: Rig, o: Record<string, unknown> = {}) {
  const { host } = await runFor(r, "creative-director", "start",
    "creative-brief");
  const a = ask(await host.call("meeting_call", { client: CLIENT,
    kind: "ideas", attendees: ["copywriter", "graphic-designer",
      "social-media-manager"], agenda: "Ideas for the Eid launch",
    rounds: 2, ...o }));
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
