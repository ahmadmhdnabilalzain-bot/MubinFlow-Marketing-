// What a meeting's tasks and record say: who has spoken in a round,
// whether a round is in, and the tasks the host makes for it.
import type {
  MarketingMeeting, MarketingStoreOps, MarketingTask,
} from "./meeting-types";
import type {
  MarketingMeetingClosed, MarketingMeetingProposed,
} from "@payroll/contract";
import { marketingGulfDate } from "../ports";
import {
  MEETING_STEPS, meetingActionTodo, meetingCloseTodo, meetingRoundTodo,
  meetingTaskId,
} from "./meeting-text";

/** A meeting task, as made: queued, for one agent, with its words. */
export function meetingTask(m: MarketingMeeting, id: string,
  agent: string, step: string, todo: string, now: string,
  built: MarketingTask["builtFrom"] = m.refs): MarketingTask {
  return { id, client: m.client, agent: agent as MarketingTask["agent"],
    artifact: "meeting-notes", step, version: 1, key: m.id, todo,
    builtFrom: built, period: m.period, state: "queued", createdAt: now };
}

/** The task of an attendee for a round. */
export const roundTask = (m: MarketingMeeting, round: number,
  agent: string, now: string) => meetingTask(m,
  meetingTaskId(m.id, stepOf(round), agent, round), agent,
  stepOf(round), meetingRoundTodo(m, round, agent), now);

/** The closing task of the chair. */
export const closeTask = (m: MarketingMeeting, now: string) =>
  meetingTask(m,
    meetingTaskId(m.id, MEETING_STEPS.close, m.chair, m.rounds),
    m.chair, MEETING_STEPS.close, meetingCloseTodo(m), now);

/** The task of one action agreed. */
export const actionTask = (m: MarketingMeeting, id: string,
  a: { owner: string; what: string; due: string;
    ref?: { artifact: string; version: number } | undefined },
  now: string, talk?: string) => meetingTask(m, id, a.owner,
  MEETING_STEPS.action, meetingActionTodo(m, a.what, a.due, talk), now,
  [...(a.ref ? [a.ref as never] : []),
    { artifact: "meeting-notes", version: 1 }]);

/** Creates tasks; one that exists is left as it is (a replay). */
export async function makeTasks(tx: MarketingStoreOps,
  tasks: readonly MarketingTask[]): Promise<string | null> {
  for (const t of tasks) {
    const w = await tx.create(t.client, "task", t);
    if (!w.ok && w.code !== "exists") return w.message;
  }
  return null;
}

/** The step of a round: the first is blind, the rest read the earlier. */
const stepOf = (round: number) =>
  MEETING_STEPS[round === 1 ? 1 : 2];

/** The round a `meeting-r2` task was made for, by its id; the open
 * one for a task made some other way. */
export function roundOfTask(m: MarketingMeeting, task: string,
  agent: string): number {
  for (let n = 2; n <= m.rounds; n++) {
    if (meetingTaskId(m.id, stepOf(n), agent, n) === task) return n;
  }
  return m.rounds;
}

/** Whether a round is in: each attendee has spoken, or their task for
 * it is blocked, done without a word, or failed past its retries. */
export async function roundIn(tx: MarketingStoreOps, m: MarketingMeeting,
  round: number, retries = 1): Promise<boolean> {
  for (const a of m.attendees) {
    if (m.contributions.some((c) => c.round === round && c.by === a)) {
      continue;
    }
    const id = meetingTaskId(m.id, stepOf(round), a, round);
    const t = await tx.get(m.client, "task", id);
    if (!t.ok) return false;
    const s = t.record.state;
    if (s === "blocked" || s === "done" || s === "waiting-for-person") {
      continue;
    }
    if (s !== "failed") return false;
    const runs = await tx.list(m.client, "agent-run",
      (x) => x.task === id);
    if (!runs.ok || runs.records.length <= retries) return false;
  }
  return true;
}

/** The notes of a closed meeting, a document. */
export function meetingNotes(m: MarketingMeeting,
  p: MarketingMeetingProposed, ids: readonly string[],
  dissent: MarketingMeetingClosed["dissent"]) {
  const seen = new Set<string>();
  const refs = m.refs.filter((r) => {
    const k = `${r.artifact}@${r.version}`;
    const fresh = r.artifact !== "meeting-notes" && !seen.has(k);
    seen.add(k);
    return fresh;
  });
  return { client: m.client, period: m.period, key: m.id,
    envelope: { artifact: "meeting-notes", client: m.client, version: 1,
      date: marketingGulfDate(p.at), author: "project-manager",
      status: "draft", builtFrom: refs, reviews: [],
      openItems: p.actions.map((a) => ({ item: a.what, owner: a.owner,
        due: a.due })), handOff: [] },
    body: { meeting: { id: m.id, kind: m.kind, chair: m.chair,
      attendees: m.attendees, agenda: m.agenda, rounds: m.rounds },
    contributions: m.contributions.map((c) => ({ round: c.round,
      by: c.by, text: c.text, ideas: c.ideas })),
    decisions: p.decisions,
    actions: p.actions.map((a, n) => ({ ...a, task: ids[n] })),
    dissent } };
}
