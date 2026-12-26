// The talks of a lesson's decision: each proposer is told it and says
// yes, and a decision ruled not to stand is read again once changed.
import type { MarketingLesson } from "@payroll/contract";
import {
  marketingTalkDue, marketingTalkFile,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingActRead } from "./talks-acted";
import type { MarketingToolEnv } from "./toolhost-types";

export const lessonProposers = (l: MarketingLesson, decider: string) =>
  [...new Set([l.proposedBy, ...(l.askedBy ?? [])])]
    .filter((who) => who !== decider);
export const lessonTalkId = (client: string, lesson: string, status: string,
  who: string) =>
  marketingKeyedId("talk-lesson", client, lesson, status, who);

/** A decision ruled not to stand, now changed: its proposer reads the
 * change, and their yes is the act. */
export async function changedAsRuled(env: MarketingToolEnv, l: MarketingLesson,
  status: string, now: string): Promise<boolean> {
  const { run, ports } = env;
  const ids = lessonProposers(l, run.agent).flatMap((who) =>
    ["approved", "retired"].filter((x) => x !== status)
      .map((x) => lessonTalkId(run.client, l.id, x, who)));
  const r = await ports.store.transaction(run.client, async (tx) => {
    for (const id of ids) {
      const got = await tx.get(run.client, "consult", id);
      if (!got.ok || !marketingTalkDue(got.record)) continue;
      const m = marketingTalkFile(got.record, `the lesson is ${status}`, now);
      if (!m.ok) continue;
      const talk = { ...m.talk };
      const at = { now, period: run.task.period! };
      if (!await marketingActRead(tx, talk, at)) {
        return marketingRefuse("store-failed", "no task");
      }
      const w = await tx.replace(run.client, "consult", talk, got.version);
      if (!w.ok) return marketingRefuse("store-failed", w.message);
    }
    return marketingOk({});
  });
  return r.ok;
}

/** A proposer's yes: the approval it waited for is one talk nearer. */
export function marketingLessonConfirmed(env: MarketingToolEnv,
  talk: string) {
  const lessons = env.opts.lessons;
  if (!lessons) return;
  for (const l of lessons.list(env.run.client)) {
    if (!l.waitsFor?.includes(talk)) continue;
    const { waitsFor, ...rest } = l;
    const left = waitsFor.filter((x) => x !== talk);
    const w = lessons.replace({ ...rest,
      ...(left.length > 0 ? { waitsFor: left } : {}) });
    if (!w.ok) throw new Error(`lesson ${l.id} not put in force: `
      + w.message);
  }
}
