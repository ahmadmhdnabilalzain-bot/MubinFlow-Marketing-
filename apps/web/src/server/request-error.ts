// What the app writes to its log when a request fails: one JSON line
// with the request's correlation id (the one the proxy gave it), the
// page's reference code (its digest, which the client reads on the
// error page), the route and the method. The address is cut at the
// query, so nothing typed into a form or a link reaches the log.
import { correlationOf, logError, type LogLine }
  from "@payroll/marketing-worker-service/error-log";

type Req = { path: string; method: string;
  headers: Record<string, string | string[] | undefined> };
type Ctx = { routePath?: string; routeType?: string };

/** Next reports one failed render more than once (the data pass and
 * the page pass); the reference code is the same, so it is told once. */
const told: string[] = [];
const already = (ref?: string) => {
  if (!ref) return false;
  if (told.includes(ref)) return true;
  told.push(ref); if (told.length > 200) told.shift();
  return false;
};

export function logRequestError(err: unknown, req: Req, ctx: Ctx,
  sink?: (line: string) => void): LogLine | null {
  if (already((err as { digest?: string } | null)?.digest)) return null;
  const given = req.headers["x-request-id"];
  return logError(err, {
    correlationId: correlationOf(typeof given === "string" ? given : null),
    route: ctx.routePath, kind: ctx.routeType, method: req.method,
    path: req.path.split("?")[0],
  }, sink);
}
