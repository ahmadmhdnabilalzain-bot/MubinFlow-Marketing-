// What every port answers with: `ok: true` and its data, or `ok:
// false` with a code from the port's closed list and a message.
// Nothing here throws for a refusal.
import type { z } from "zod";

/** A refusal: a code from the port's own list, and a sentence. */
export type MarketingRefusal<C extends string> = {
  readonly ok: false;
  readonly code: C;
  readonly message: string;
};

/** A success carrying its data. */
export type MarketingOk<T extends object = object> =
  { readonly ok: true } & T;

/** An answer: success with data, or a refusal. */
export type MarketingAnswer<T extends object, C extends string> =
  MarketingOk<T> | MarketingRefusal<C>;

/** Builds a success. */
export function marketingOk<T extends object>(data: T): MarketingOk<T>;
/** Builds a bare success. */
export function marketingOk(): MarketingOk<object>;
/** Builds a success from its data. */
export function marketingOk(data: object = {}): MarketingOk<object> {
  return { ok: true, ...data };
}

/** Builds a refusal. */
export function marketingRefuse<C extends string>(
  code: C, message: string,
): MarketingRefusal<C> {
  return { ok: false, code, message };
}

/** Parses a record against its schema; a failure is a refusal that
 * names the paths, never the values. */
export function marketingParse<S extends z.ZodType, C extends string>(
  schema: S, value: unknown, code: C,
): MarketingOk<{ value: z.infer<S> }> | MarketingRefusal<C> {
  const r = schema.safeParse(value);
  if (r.success) return marketingOk({ value: r.data as z.infer<S> });
  const paths = r.error.issues.map((i) =>
    i.path.map(String).join(".") || "(record)");
  return marketingRefuse(code,
    `does not match its schema at ${paths.slice(0, 5).join(", ")}`);
}

/** What may be logged of an error: its kind, its code and where it was
 * thrown. Never its message, which can carry a secret or a client's
 * text. */
function marketingCauseLine(e: unknown): string {
  if (!(e instanceof Error)) return `thrown ${typeof e}`;
  const code = (e as { code?: unknown }).code;
  const safe = typeof code === "string" && /^[A-Z0-9_]{1,32}$/i.test(code)
    ? ` ${code}` : "";
  // the header holds the message once: frames are read only after it
  const stack = e.stack ?? "";
  const from = e.message ? stack.indexOf(e.message) : -1;
  const trace = from < 0 ? stack : stack.slice(from + e.message.length);
  const at = trace.split("\n").map((l) => l.trim())
    .filter((l) => /^at .*(\/|file:|node:).*:\d+:\d+\)?$/.test(l)).slice(0, 3);
  return [`${e.constructor.name}${safe}`, ...at].join(" | ");
}

/** Wraps every method of a port so that a call that fails inside it
 * becomes a refusal with `code`, never a throw. Keys are unchanged.
 * The error itself is kept on the refusal as `cause`, which does not
 * enumerate, so it is never serialised to a client. */
export function marketingGuard<P extends object>(
  port: P, code: string,
): P {
  const out: Record<string, unknown> = {};
  for (const [name, fn] of Object.entries(port)) {
    out[name] = typeof fn !== "function" ? fn
      : async (...args: unknown[]) => {
        try {
          return await (fn as (...a: unknown[]) => unknown)(...args);
        } catch (cause) {
          console.warn(`port ${name} failed: ${marketingCauseLine(cause)}`);
          return Object.defineProperty(marketingRefuse(code,
            `${name} could not take that input`), "cause", { value: cause });
        }
      };
  }
  return out as P;
}

/** A deep copy through JSON, so a caller cannot reach stored state. */
export function marketingCopy<T>(v: T): T {
  return structuredClone(v);
}
