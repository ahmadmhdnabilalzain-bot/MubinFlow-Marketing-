// The queue's handler for the kind `social-post` (LEDGER 5di): a worker
// that holds a post unit runs the gate again and sends it to the
// client's own account, through the order's own function. A busy answer
// puts the unit back for a later try; a refusal ends it, with the
// reasons in the order's post record.
import type {
  Handler, PostPayload, Unit,
} from "@payroll/marketing-queue";
import type { JobEnv } from "./jobs";
import { runPostUnit, type SchedulePorts } from "./schedule-order";
import { postKey, POSTS, type PostResult } from "./schedule-core";
import { alreadySent, externalIdOf } from "./schedule-post-once";
import { recorded } from "./schedule-send";

/** The order is told of a send that used up its tries. */
async function lastFailure(e: JobEnv, p: SchedulePorts, client: string,
  body: PostPayload, at: string) {
  const key = postKey({ client, order: body.order }, body.piece);
  const had = await e.records.get<PostResult>(POSTS, key);
  // a try that wrote its own answer (a refusal) keeps it
  if (had?.state === "posted" || had?.state === "partial"
    || had?.attempt === body.attempt) return;
  // the answer may have been lost: looked for once more. Unread, the end is
  // written all the same: a later try looks the post up before it sends
  const went = await alreadySent(e, p,
    externalIdOf(client, body.order, body)).catch(() => undefined);
  if (went) {
    await recorded(e, p, client, body.order, body, at, went);
    return;
  }
  await e.records.put(POSTS, key, { state: "failed", at,
    attempt: body.attempt, reasons: ["send-failed"] });
}

export function postHandler(e: JobEnv, p: SchedulePorts,
  now: () => string): Handler {
  return {
    // the tries are used up, or the worker died twice: the order is told
    gaveUp: (u: Unit) => lastFailure(e, p, u.client,
      u.payload as PostPayload, now()),
    // one request of Zernio's: it also makes the worker ask the spend
    // rule first (an unpaid client's unit is held, not sent), and a limit
    // row for the vendor, once set, applies with no change here
    plan: () => ({ needs: [{ vendor: "zernio", keyId: "agency",
      want: { requests: 1 } }], costCeilingMicros: 0 }),
    run: async (u: Unit) => {
      const body = u.payload as PostPayload;
      try {
        await runPostUnit(e, p, u.client, body.order, body, now());
        const got = await e.records.get<PostResult>(POSTS,
          postKey({ client: u.client, order: body.order }, body.piece));
        const worked = got?.state === "partial"
          ? { done: false as const, why: "published in part" }
          : { done: true as const };
        return { ok: true as const, ...worked,
          result: { piece: body.piece }, used: [{ requests: 1 }] };
      } catch (x) {
        const cause = String((x as Error).message);
        // a refusal is final; anything else is tried again (the send's
        // key is the same, so it never posts twice)
        const refused = cause.startsWith("post refused:");
        return { ok: false as const, cause, retryable: !refused };
      }
    },
  };
}
