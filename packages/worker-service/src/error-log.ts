// The one error logger of the app, the host and the worker: a line of
// JSON on stderr for each failure, with a correlation id for the
// request or the job it belongs to. No service is paid and nothing
// leaves the machine; the host's own log collects the lines. The
// reference code a client reads on the error page is the same id (or
// the page's digest, which the line carries as `ref`), so support finds
// the line from what the client reports.
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

export type LogLevel = "error" | "warn" | "info";
export type LogLine = {
  ts: string; level: LogLevel; msg: string; correlationId: string;
  name?: string; stack?: string; ref?: string;
  [field: string]: unknown;
};

const ID = /^[A-Za-z0-9._-]{8,64}$/;
const store = new AsyncLocalStorage<string>();

/** A fresh id: short enough to read out over the phone. */
export const newCorrelationId = (): string =>
  randomUUID().replace(/-/g, "").slice(0, 16);

/** A given id when it is plain and of a sane length, else a new one:
 * an id from outside is never trusted to be safe in a log line. */
export const correlationOf = (given?: string | null): string =>
  given && ID.test(given) ? given : newCorrelationId();

/** An id made from the parts of a job (client, step, slot): the parts
 * are cleaned so the id stays plain, and the same job gives the same id
 * every time it is told. */
export const idFrom = (...parts: string[]): string => {
  const id = parts.join("-").replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 64);
  return ID.test(id) ? id : newCorrelationId();
};

/** Runs `fn` with `id` as the current correlation id. */
export const withCorrelation = <T>(id: string, fn: () => T): T =>
  store.run(id, fn);

export const currentCorrelation = (): string | undefined => store.getStore();

const text = (v: unknown, max: number) =>
  String(v ?? "").replace(/\s+/g, " ").slice(0, max);

/** The line for one failure. Fields in `ctx` are added as they are;
 * the message and the stack are cut so one line stays one line. */
export function errorLine(err: unknown,
  ctx: { correlationId?: string; level?: LogLevel; ref?: string;
    /** The time as the caller's own clock tells it (an injected clock
     * in the host); the machine's clock only when none is given. */
    ts?: string; [field: string]: unknown } = {}): LogLine {
  const e = err as { name?: string; message?: string; stack?: string;
    digest?: string } | null;
  const { correlationId, level, ref, ts, ...rest } = ctx;
  const line: LogLine = {
    ts: ts ?? new Date().toISOString(), level: level ?? "error",
    msg: text(e?.message ?? err, 500),
    correlationId: correlationOf(correlationId ?? currentCorrelation()),
    ...rest,
  };
  if (e?.name) line.name = text(e.name, 80);
  if (e?.stack) line.stack = text(e.stack, 2000);
  const r = ref ?? e?.digest;
  if (r) line.ref = text(r, 80);
  return line;
}

export type Sink = (line: string) => void;
const toStderr: Sink = (l) => { process.stderr.write(l + "\n"); };

/** Writes the line and gives it back. Never throws: a failure of the
 * logger must not become a second failure. */
export function logError(err: unknown,
  ctx: Parameters<typeof errorLine>[1] = {}, sink: Sink = toStderr):
LogLine {
  const line = errorLine(err, ctx);
  try { sink(JSON.stringify(line)); } catch { /* the line is lost */ }
  return line;
}
