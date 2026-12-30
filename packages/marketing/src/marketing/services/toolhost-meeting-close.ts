// `meeting_close`: once the open round is in, the chair closes the
// meeting or opens another round. Each attendee then confirms the
// decisions; only then does the record close, with its notes and the
// actions (talks-c.ts).
import type {
  MarketingMeeting, MarketingMeetingCloseInput,
} from "@payroll/contract";
import { MarketingAgentId } from "@payroll/contract";
import {
  marketingGulfDate, marketingRefuse,
} from "../ports";
<<<<<<< HEAD
import { roundIn } from "./meeting-state";
import {
  marketingMeetingClosedOutput, marketingMeetingPropose,
  marketingMeetingRepropose,
} from "./talks-c";
import {
  marketingDecisionTalks, marketingRedoOwed,
} from "./talks-meeting-redo";
||||||| merged common ancestors
import { roundIn } from "./meeting-state";
import { marketingMeetingClosedOutput, marketingMeetingPropose }
  from "./talks-c";
=======
import { makeTasks, roundIn, roundTask } from "./meeting-state";
import type { MarketingStoreOps } from "./meeting-types";
import { marketingMeetingClosedOutput, marketingMeetingPropose }
  from "./talks-c";
>>>>>>> origin/claude/w-fourth-join
import { refusal } from "./toolhost-refusal";
import { marketingFiling,
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

/** Words of a refusal for what the close says, or null if it is well
 * made: an owner is an agent, a date is not past. */
function badClose(i: MarketingMeetingCloseInput, today: string):
  string | null {
  if (i.again !== undefined && i.decisions.length + i.actions.length > 0) {
    return "give `again` or the decisions and actions, not both";
  }
  for (const a of i.actions) {
    if (!MarketingAgentId.safeParse(a.owner).success) {
      return "an action's owner is an agent; a matter for a person is "
        + "an escalation, not an action";
    }
    if (a.due < today) return `an action is due ${a.due}, before today`;
  }
  return null;
}

const marketingClosedOk = () => ({ ok: true as const });

/** Opens the next round: the chair's words say what is still open. */
async function nextRound(tx: MarketingStoreOps, m: MarketingMeeting,
  version: number, open: string, now: string) {
  const next = { ...m, rounds: m.rounds + 1,
    again: [...m.again ?? [], open] };
  const w = await tx.replace(m.client, "meeting", next, version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  const bad = await makeTasks(tx, next.attendees.map((a) =>
    roundTask(next, next.rounds, a, now)));
  return bad === null ? null : marketingRefuse("store-failed", bad);
}

/** `meeting_close`: only the chair, only once the open round is in. */
export async function marketingToolMeetingClose(env: MarketingToolEnv,
  i: MarketingMeetingCloseInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("internal", "no clock");
  const r = await marketingFiling(env, async (tx) => {
    const got = await tx.get(run.client, "meeting", i.meeting);
    if (!got.ok) return marketingRefuse("no-such-document", "no such meeting");
    const m = got.record;
    if (m.chair !== run.agent) {
      return marketingRefuse("not-your-task", "only the chair closes it");
    }
    const talks = m.proposed === undefined ? null
      : await marketingDecisionTalks(tx, run.client, m.id);
    const redo = !!talks?.ok
      && marketingRedoOwed(talks.records.map((x) => x.record));
    if (m.state === "closed" || (m.proposed !== undefined && !redo)) {
      return marketingRefuse("already-decided", "the meeting is closed "
        + "or waits for its attendees to confirm");
    }
    if (!await roundIn(tx, m, m.rounds)) {
      return marketingRefuse("not-ready", "the open round is not in");
    }
    const bad = badClose(i, marketingGulfDate(now.instant));
    if (bad !== null) return marketingRefuse("bad-input", bad);
<<<<<<< HEAD
    const put = redo ? marketingMeetingRepropose : marketingMeetingPropose;
    return await put(tx, m, got.version,
||||||| merged common ancestors
    return await marketingMeetingPropose(tx, m, got.version,
=======
    if (i.again !== undefined) {
      return await nextRound(tx, m, got.version, i.again, now.instant)
        ?? marketingClosedOk();
    }
    return await marketingMeetingPropose(tx, m, got.version,
>>>>>>> origin/claude/w-fourth-join
      { at: now.instant, decisions: i.decisions, actions: i.actions })
      ?? marketingClosedOk();
  });
  return r.ok ? marketingMeetingClosedOutput() : refusal(r.code, r.message);
}
