// The queue's handler for the kind `social-post` (LEDGER 4rw): a worker
// that holds a post unit runs the gate again and sends it to the
// client's own account, through the order's own function. A busy answer
// puts the unit back for a later try; a refusal ends it, with the
// reasons in the order's post record.
import type {
  Handler, PostPayload, Unit,
} from "@payroll/marketing-queue";
import type { JobEnv } from "./jobs";
import { runPostUnit, type SchedulePorts } from "./schedule-order";

export function postHandler(e: JobEnv, p: SchedulePorts,
  now: () => string): Handler {
  return {
    // one request of Zernio's: it also makes the worker ask the spend
    // rule first (an unpaid client's unit is held, not sent), and a limit
    // row for the vendor, once set, applies with no change here
    plan: () => ({ needs: [{ vendor: "zernio", keyId: "agency",
      want: { requests: 1 } }], costCeilingMicros: 0 }),
    run: async (u: Unit) => {
      const body = u.payload as PostPayload;
      try {
        await runPostUnit(e, p, u.client, body.order, body, now());
        return { ok: true as const, result: { piece: body.piece },
          used: [{ requests: 1 }] };
      } catch (x) {
        const cause = String((x as Error).message).slice(0, 300);
        return { ok: false as const, cause,
          retryable: cause.startsWith("busy") };
      }
    },
  };
}
