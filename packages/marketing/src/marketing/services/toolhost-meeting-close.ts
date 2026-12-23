// `meeting_close`: the chair closes the meeting once the last round is
// in. Each action becomes a queued task for its owner, and the record
// becomes the notes of the meeting, a document.
import type {
  MarketingMeeting, MarketingMeetingCloseInput,
} from "@payroll/contract";
import { MarketingAgentId } from "@payroll/contract";
import {
  marketingGulfDate, marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { actionTask, makeTasks, roundIn } from "./meeting-state";
import { meetingActionId } from "./meeting-text";
import { refusal } from "./toolhost-refusal";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Action = MarketingMeetingCloseInput["actions"][number];

/** Words of a refusal for what the close says, or null if it is well
 * made: an owner is an agent, dissent names an attendee, a date is
 * not past. */
function badClose(m: MarketingMeeting, i: MarketingMeetingCloseInput,
  today: string): string | null {
  for (const a of i.actions) {
    if (!MarketingAgentId.safeParse(a.owner).success) {
      return "an action's owner is an agent; a matter for a person is "
        + "an escalation, not an action";
    }
    if (a.due < today) return `an action is due ${a.due}, before today`;
  }
  const away = i.dissent.find((d) => !m.attendees.includes(d.attendee));
  return away ? `${away.attendee} did not attend, so cannot dissent`
    : null;
}

function notesOf(m: MarketingMeeting, i: MarketingMeetingCloseInput,
  ids: readonly string[]) {
  return { meeting: { id: m.id, kind: m.kind, chair: m.chair,
    attendees: m.attendees, agenda: m.agenda, rounds: m.rounds },
  contributions: m.contributions.map((c) => ({ round: c.round, by: c.by,
    text: c.text, ideas: c.ideas })),
  decisions: i.decisions,
  actions: i.actions.map((a, n) => ({ ...a, task: ids[n] })),
  dissent: i.dissent };
}

function documentOf(m: MarketingMeeting, i: MarketingMeetingCloseInput,
  ids: readonly string[], at: string) {
  const seen = new Set<string>();
  const refs = m.refs.filter((r) => {
    const k = `${r.artifact}@${r.version}`;
    const fresh = r.artifact !== "meeting-notes" && !seen.has(k);
    seen.add(k);
    return fresh;
  });
  return { client: m.client, period: m.period, key: m.id,
    envelope: { artifact: "meeting-notes", client: m.client, version: 1,
      date: marketingGulfDate(at), author: "project-manager", status: "draft",
      builtFrom: refs, reviews: [],
      openItems: i.actions.map((a) => ({ item: a.what, owner: a.owner,
        due: a.due })), handOff: [] },
    body: notesOf(m, i, ids) };
}

async function write(tx: MarketingStoreOps, m: MarketingMeeting,
  version: number, i: MarketingMeetingCloseInput, at: string) {
  const ids = i.actions.map((_a: Action, n: number) =>
    meetingActionId(m.id, n));
  const tasks = i.actions.map((a, n) => actionTask(m, ids[n]!,
    { ...a, owner: a.owner as string }, at));
  const bad = await makeTasks(tx, tasks);
  if (bad !== null) return marketingRefuse("store-failed", bad);
  const d = await tx.create(m.client, "document",
    documentOf(m, i, ids, at));
  if (!d.ok && d.code !== "exists") {
    return marketingRefuse("store-failed", d.message);
  }
  const closed = { ...m, state: "closed" as const, closed: { at,
    decisions: i.decisions, dissent: i.dissent,
    actions: i.actions.map((a, n) => ({ ...a, task: ids[n]! })) } };
  const w = await tx.replace(m.client, "meeting", closed, version);
  return w.ok ? marketingOk({ tasks: ids.length })
    : marketingRefuse("store-failed", w.message);
}

/** `meeting_close`: only the chair, only once the last round is in. */
export async function marketingToolMeetingClose(env: MarketingToolEnv,
  i: MarketingMeetingCloseInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("internal", "no clock");
  const r = await ports.store.transaction(run.client, async (tx) => {
    const got = await tx.get(run.client, "meeting", i.meeting);
    if (!got.ok) return marketingRefuse("no-such-document", "no such meeting");
    const m = got.record;
    if (m.chair !== run.agent) {
      return marketingRefuse("not-your-task", "only the chair closes it");
    }
    if (m.state === "closed") {
      return marketingRefuse("already-decided", "the meeting is closed");
    }
    if (!await roundIn(tx, m, m.rounds)) {
      return marketingRefuse("not-ready", "the last round is not in");
    }
    const bad = badClose(m, i, marketingGulfDate(now.instant));
    if (bad !== null) return marketingRefuse("bad-input", bad);
    return write(tx, m, got.version, i, now.instant);
  });
  return r.ok ? marketingOk({ output: { closed: true,
    tasks: (r as { tasks: number }).tasks, notes: "meeting-notes" } })
    : refusal(r.code, r.message);
}
