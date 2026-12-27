// A post no maker changed is asked of the client again. Its reason for
// them is the one the manager wrote for them, and only that; past its
// planned time it waits for a date.
import {
  MARKETING_MODEL_NAME, marketingClientWordIn, marketingPayloadHash,
  type MarketingAction,
  type MarketingClientChange, type MarketingPost,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingNewDateRow } from "./date-row";
import type { MarketingStoreOps } from "../ports";

export type MarketingGiven = { at: string; forClient?: string | undefined };

/** Why the client cannot be shown these words. */
export function marketingReasonUnfit(words: string): string | undefined {
  const named = marketingClientWordIn(words)
    ?? MARKETING_MODEL_NAME.exec(words)?.[0] ?? null;
  return named === null ? undefined : `the client reads this, and `
    + `"${named}" is a word of ours: say it without; nothing was recorded`;
}

/** Its planned time has passed: it waits for a date, and no new one is
 * made up. */
export const marketingDatePassed = (due: string, now: string): boolean =>
  Date.parse(due) <= Date.parse(now);

/** The reason goes where the client's page reads it. */
export async function marketingStandsKept(tx: MarketingStoreOps,
  client: string, id: string, why: MarketingGiven, whole: boolean) {
  const had = await tx.get(client, "post-answer", id);
  const asItWas = { at: why.at,
    ...why.forClient ? { reason: why.forClient } : {} };
  const w = had.ok ? await tx.replace(client, "post-answer",
    { ...had.record, asItWas, givenBack: had.record.givenBack || whole },
    had.version)
    : await tx.create(client, "post-answer",
      { client, id, unchanged: [], givenBack: whole, asItWas });
  return w.ok;
}

/** The post and its new ask. Where its time has passed it keeps the
 * planned time it had and is marked undated: it goes out only once a
 * date is stored. */
function again(change: MarketingClientChange, post: MarketingPost,
  old: MarketingAction, now: string) {
  const lifted = marketingDatePassed(old.dueAt, now);
  const next = { ...post, state: "ready" as const,
    ...lifted ? { undated: true as const } : {} };
  const { state: _s, ...body } = next;
  const { answerData: _a, notAfter, silenceUntil, ...kept } = old;
  const renewed = { ...kept,
    id: marketingKeyedId("action", change.client, old.id, "again"),
    idempotencyKey: `mk-again-${change.id}`, state: "held" as const,
    allowedBy: { by: "awaiting" as const, person: "client" as const },
    payload: { ...old.payload,
      hash: marketingPayloadHash("post", body as never) },
    ...lifted ? { silenceUntil: "never" as const }
      : { ...notAfter ? { notAfter } : {},
        ...silenceUntil ? { silenceUntil } : {} },
    attempts: 0 } as MarketingAction;
  return { next, renewed, lifted };
}

/** Asks first, moves the post last: a cut leaves the row open and the
 * next "settled" finishes. False where nothing could be finished. */
export async function marketingPostGivenBack(tx: MarketingStoreOps,
  client: string, subject: string, why: MarketingGiven): Promise<boolean> {
  const change = await tx.get(client, "client-change",
    subject.slice("sent back ".length));
  if (!change.ok || change.record.about.type !== "piece") return false;
  const { post, action } = change.record.about;
  const p = await tx.get(client, "post", post);
  if (!p.ok) return false;
  if (p.record.state !== "changes-requested") return true;
  const a = await tx.get(client, "action", action);
  if (!a.ok) return false;
  const made = again(change.record, p.record, a.record, why.at);
  if (!await marketingStandsKept(tx, client, change.record.id, why, true)) {
    return false;
  }
  const w = await tx.create(client, "action", made.renewed);
  if (!w.ok && w.code !== "exists") return false;
  if (made.lifted && !await marketingNewDateRow(tx, client,
    change.record.id, made.next, why.at)) return false;
  return (await tx.replace(client, "post", made.next, p.version)).ok;
}
