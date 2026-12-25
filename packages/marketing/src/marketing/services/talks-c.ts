// Share C of the talk rule: a meeting closes only when each attendee has
// confirmed its decisions or recorded dissent, and each action is done
// only when the chair has confirmed the owner's report.
import type {
  MarketingMeeting, MarketingMeetingProposed, MarketingTask,
} from "@payroll/contract";
import {
  marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingGulfDate, marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingToldCut } from "./told-cut";
import { actionTask, makeTasks } from "./meeting-state";
import { meetingActionId } from "./meeting-text";
import { marketingTalkFollow } from "./talks";

type Tx = Parameters<typeof marketingTalkFollow>[0];

const ASK = "Do you confirm the decisions of this meeting? If not, "
  + "settled false and your dissent in words.";

const decisionTalk = (meeting: string, attendee: string) =>
  `${meeting}-dec-${attendee}`;
export const marketingActionTalk = (meeting: string, n: number) =>
  `${meeting}-act-${n}`;

function decisionsText(m: MarketingMeeting,
  p: MarketingMeetingProposed): string {
  const list = p.decisions.map((d, i) => `${i + 1}. ${d}`).join(" ");
  return marketingToldCut(`${m.kind} meeting on "${m.agenda}". `
    + (list === "" ? "No decision was taken." : `Decisions: ${list}`), 600);
}

/** The chair's close as a proposal, and one talk for each attendee. */
export async function marketingMeetingPropose(tx: Tx,
  m: MarketingMeeting, version: number, p: MarketingMeetingProposed) {
  const w = await tx.replace(m.client, "meeting",
    { ...m, proposed: p }, version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  for (const a of m.attendees) {
    const id = decisionTalk(m.id, a);
    const t = marketingTalkOpen({ id, client: m.client,
      channel: "meeting-decisions", opener: a, to: m.chair, question: ASK,
      askerTask: id, consultTask: id,
      answered: decisionsText(m, p) }, p.at);
    const c = await tx.create(m.client, "consult", t);
    const got = c.ok ? await tx.get(m.client, "consult", id) : c;
    if (!got.ok) return marketingRefuse("store-failed", "no talk");
    const bad = await marketingTalkFollow(tx, t,
      (got as { version: number }).version,
      { now: p.at, period: m.period });
    if (bad !== null) return bad;
  }
  return null;
}

/** The dissent the attendees recorded: what each would not take. */
function dissentOf(talks: readonly MarketingTalk[]) {
  return talks.flatMap((t) => {
    const said = (t.turns ?? []).filter((x) => x.kind === "again")
      .map((x) => x.text);
    return said.length === 0 ? [] : [{ attendee: t.asker,
      why: marketingToldCut(said.join(" "), 300) }];
  });
}

function notesDocument(m: MarketingMeeting, p: MarketingMeetingProposed,
  ids: readonly string[], dissent: ReturnType<typeof dissentOf>) {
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

/** Each action's task, and the talk in which its owner reports it done
 * and the chair confirms. The chair's own action is no talk. */
async function actionTalks(tx: Tx, m: MarketingMeeting,
  p: MarketingMeetingProposed, ids: readonly string[], at: string) {
  const tasks: MarketingTask[] = p.actions.map((a, n) => actionTask(m,
    ids[n]!, { ...a, owner: a.owner as string }, at,
    a.owner === m.chair ? undefined : marketingActionTalk(m.id, n)));
  const bad = await makeTasks(tx, tasks);
  if (bad !== null) return bad;
  for (const [n, a] of p.actions.entries()) {
    if (a.owner === m.chair) continue;
    const id = marketingActionTalk(m.id, n);
    const t = marketingTalkOpen({ id, client: m.client,
      channel: "meeting-action", opener: m.chair, to: a.owner as string,
      question: marketingToldCut(`Report this action done: ${a.what} `
        + `(due ${a.due}).`, 400), askerTask: id,
      consultTask: ids[n]! }, at);
    const c = await tx.create(m.client, "consult", t);
    if (!c.ok && c.code !== "exists") return c.message;
  }
  return null;
}

/** Closes the meeting once every attendee's talk is confirmed. */
export async function marketingMeetingSettle(tx: Tx, talk: MarketingTalk,
  at: string) {
  const meeting = talk.id.slice(0, talk.id.lastIndexOf("-dec-"));
  const got = await tx.get(talk.client, "meeting", meeting);
  if (!got.ok) return marketingRefuse("store-failed", "no meeting");
  const m = got.record;
  const p = m.proposed;
  if (p === undefined || m.state !== "open") return null;
  const l = await tx.list(talk.client, "consult", (c) =>
    c.id.startsWith(`${m.id}-dec-`));
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  if (l.records.some((r) => r.record.state !== "confirmed")) return null;
  const ids = p.actions.map((_a, n) => meetingActionId(m.id, n));
  const bad = await actionTalks(tx, m, p, ids, at);
  if (bad !== null) return marketingRefuse("store-failed", bad);
  const dissent = dissentOf(l.records.map((r) => r.record));
  const d = await tx.create(m.client, "document",
    notesDocument(m, p, ids, dissent));
  if (!d.ok && d.code !== "exists") {
    return marketingRefuse("store-failed", d.message);
  }
  const { proposed: _p, ...rest } = m;
  const w = await tx.replace(m.client, "meeting", { ...rest,
    state: "closed", closed: { at, decisions: p.decisions, dissent,
      actions: p.actions.map((a, n) => ({ ...a, task: ids[n]! })) } },
  got.version);
  return w.ok ? null : marketingRefuse("store-failed", w.message);
}

/** An action task that ended with its report still owed: the owner is
 * asked again on a talk task, which the orchestrator then runs. */
export async function marketingMeetingTalksTakeUp(ops: MarketingStoreOps,
  client: string, now: string): Promise<number> {
  const l = await ops.list(client, "consult", (c) =>
    c.channel === "meeting-action" && c.state === "open"
    && c.ruler === undefined);
  if (!l.ok) return 0;
  let taken = 0;
  for (const { record } of l.records) {
    const t = await ops.get(client, "task", record.consultTask);
    if (!t.ok || t.record.artifact !== "meeting-notes"
      || t.record.state !== "done") continue;
    const got = await ops.get(client, "consult", record.id);
    if (!got.ok) continue;
    const bad = await marketingTalkFollow(ops as Tx, got.record,
      got.version, { now, period: t.record.period });
    if (bad === null) taken += 1;
  }
  return taken;
}

export const marketingMeetingClosedOutput = () => marketingOk({
  output: { closed: false, next: "each attendee confirms the decisions "
    + "or records dissent; then the record closes and the actions "
    + "start", notes: "meeting-notes" } });
