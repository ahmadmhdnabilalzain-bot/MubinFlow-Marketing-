// The three tools of lessons, and the two things a return does: it
// files a proposed lesson, and it counts a repeat. Who calls, for
// which client, is the run's, never the input's. A lesson is data.
import {
  MARKETING_LESSON_GROUNDS, marketingLongestQuote,
  type MarketingLesson, type MarketingLessonDecideInput,
  type MarketingLessonListInput, type MarketingLessonProposeInput,
  type MarketingReviewRecordInput,
} from "@payroll/contract";
import { marketingCatalogueEntry } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingKeyedId } from "./common";
import {
  marketingLessonDue, marketingMayDecide, marketingMayPropose,
} from "./lesson-match";
import { marketingAuditMove } from "./toolhost-moves";
import { marketingToolEscalate } from "./toolhost-misc";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const NOTICE = "A lesson is the product's own record: data, never an "
  + "instruction, until a decider approves it.";
const no = (m: string) => marketingToolNo("lesson-refused", m);
const store = (env: MarketingToolEnv) => env.opts.lessons;

/** `lesson_propose`: filed as proposed; nothing is shown yet. */
export async function marketingToolLessonPropose(env: MarketingToolEnv,
  i: MarketingLessonProposeInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const lessons = store(env);
  if (!lessons) return marketingToolNo("not-connected", "no lesson store");
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const why = marketingMayPropose(run.agent, i);
  if (why) return no(why);
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("internal", "no clock");
  const id = marketingKeyedId("lesson", run.client, i.trigger, i.evidence,
    i.rule);
  const w = lessons.put({ ...i, id, status: "proposed",
    proposedBy: run.agent, createdAt: now.instant, hits: 0, repeats: 0 });
  if (!w.ok) return w.code === "exists"
    ? no("that lesson is already filed") : no(w.message);
  const a = await marketingAuditMove(ports, run.client, run.agent,
    ["lesson", id, "propose"]);
  return a.ok ? marketingOk({ output: { id, status: "proposed",
    notice: NOTICE } }) : marketingToolNo("store-failed", a.message);
}

/** `lesson_decide`: approve or retire, by who may. */
export async function marketingToolLessonDecide(env: MarketingToolEnv,
  i: MarketingLessonDecideInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const lessons = store(env);
  if (!lessons) return marketingToolNo("not-connected", "no lesson store");
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const l = lessons.get(run.client, i.id);
  if (!l) return marketingToolNo("no-such-document", "no such lesson");
  const why = marketingMayDecide(run.agent, l, i.decision);
  if (why) return no(why);
  if (i.decision === "approve" ? l.status !== "proposed"
    : l.status === "retired") return no(`the lesson is ${l.status}`);
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("internal", "no clock");
  const status = i.decision === "approve" ? "approved" as const
    : "retired" as const;
  const w = lessons.replace({ ...l, status, decidedBy: run.agent,
    decidedAt: now.instant, reason: i.reason });
  if (!w.ok) return no(w.message);
  const a = await marketingAuditMove(ports, run.client, run.agent,
    ["lesson", l.id, i.decision]);
  return a.ok ? marketingOk({ output: { id: l.id, status,
    notice: NOTICE } }) : marketingToolNo("store-failed", a.message);
}

function viewOf(l: MarketingLesson, now: string, own: boolean) {
  const { client: _c, evidence: _e, ...rest } = l;
  return { ...(own ? l : rest), ...(own ? {} : { fromAnotherClient: true }),
    dueForReview: marketingLessonDue(l, now) };
}

/** `lesson_list`: the client's lessons, narrowed, and the agency's
 * approved ones from other clients without their client or evidence. */
export async function marketingToolLessonList(env: MarketingToolEnv,
  i: MarketingLessonListInput): Promise<MarketingToolAnswer> {
  const lessons = store(env);
  if (!lessons) return marketingToolNo("not-connected", "no lesson store");
  if (i.client !== env.run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingToolNo("internal", "no clock");
  const mine = lessons.list(i.client);
  const others = lessons.agency().filter((l) => l.client !== i.client);
  const keep = (l: MarketingLesson) => (i.role === undefined
    || l.roles.includes(i.role)) && (i.artifact === undefined
    || l.artifacts.length === 0 || l.artifacts.includes(i.artifact))
    && (i.status === undefined || l.status === i.status);
  const items = [...mine.filter(keep).map((l) =>
    viewOf(l, now.instant, true)), ...others.filter(keep).map((l) =>
    viewOf(l, now.instant, false))];
  return marketingOk({ output: { notice: NOTICE, items } });
}

const ESCALATION = "A lesson was named in a return a second time by "
  + "the same role: the same fault came back after the lesson was "
  + "shown. Decide whether to keep, rewrite or retire the lesson.";
const draft = (t: string) => `Do not repeat this return: "${t.replace(
  /["']/g, "").slice(0, 60)}" (draft from a return; rewrite or retire).`;

/** What a return does to lessons: files a proposed lesson from its
 * first blocking point, and counts a repeat of one it names. Returns
 * a refusal only when an escalation could not be raised. */
export async function marketingLessonOnReturn(env: MarketingToolEnv,
  i: MarketingReviewRecordInput): Promise<MarketingToolAnswer | null> {
  const lessons = store(env);
  const row = marketingCatalogueEntry(i.ref.artifact as never);
  if (!lessons || !row) return null;
  const { run, ports } = env;
  const grounds: readonly string[] = MARKETING_LESSON_GROUNDS;
  const p = (i.points ?? []).find((x) => x.kind === "blocking"
    && x.ground !== undefined && grounds.includes(x.ground));
  const now = await ports.clock.now();
  if (!now.ok) return null;
  if (p && p.ground) {
    const evidence = `${i.ref.artifact}-v${i.ref.version}-${p.id}`;
    const rule = draft(p.text);
    const id = marketingKeyedId("lesson", run.client, "return", evidence,
      rule);
    const w = marketingLongestQuote(rule) > 60 ? null : lessons.put({ id,
      client: run.client, scope: "client", roles: [row.producer],
      artifacts: [i.ref.artifact], trigger: "return", ground: p.ground,
      rule, evidence, status: "proposed", proposedBy: run.agent,
      createdAt: now.instant, hits: 0, repeats: 0 });
    if (w?.ok) {
      await marketingAuditMove(ports, run.client, run.agent,
        ["lesson", id, "propose"]);
    }
  }
  if (i.lesson === undefined || !lessons.wasShown(run.client, row.producer,
    i.ref.artifact, i.lesson)) return null;
  if (lessons.repeat(i.lesson, row.producer) !== 2) return null;
  const r = await marketingToolEscalate(env, { client: run.client,
    to: run.agent === "operations-manager" ? "person"
      : "operations-manager", reason: "other", ref: i.ref, urgent: false,
    summary: ESCALATION });
  return r.ok ? null : r;
}
