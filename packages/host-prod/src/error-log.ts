// The host's error logging is the worker service's one logger (so a
// line from the app, the worker and the runner has one shape), and the
// wrap that gives each queue unit its own correlation id: the unit's
// id. A throw is logged and passed on as it was; a refusal is logged
// with its cause. Nothing about what the unit does changes.
import type { Handler, Unit } from "@payroll/marketing-queue";
import { logError, withCorrelation }
  from "@payroll/marketing-worker-service/error-log";

export {
  correlationOf, currentCorrelation, errorLine, idFrom, logError,
  newCorrelationId, withCorrelation,
} from "@payroll/marketing-worker-service/error-log";

type Sink = (line: string) => void;

/** `h` with the unit's id as correlation id and its failures logged,
 * stamped by the host's own clock `iso`. */
export function logged(kind: string, h: Handler, iso: () => string,
  sink?: Sink): Handler {
  return { ...h, run: (u: Unit, ctx) => withCorrelation(u.id, async () => {
    const base = { correlationId: u.id, kind, client: u.client };
    const at = () => ({ ts: iso() });
    try {
      const out = await h.run(u, ctx);
      if (!out.ok) logError(out.cause ?? "refused",
        { ...base, ...at(), level: "warn", retryable: out.retryable }, sink);
      return out;
    } catch (e) { logError(e, { ...base, ...at() }, sink); throw e; }
  }) };
}

export const loggedAll = (hs: Record<string, Handler>,
  iso: () => string, sink?: Sink) => Object.fromEntries(
  Object.entries(hs).map(([k, h]) => [k, logged(k, h, iso, sink)]));
