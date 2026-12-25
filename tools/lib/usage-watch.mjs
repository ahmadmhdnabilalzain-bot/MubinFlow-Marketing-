// What the gate wrote during one render (the owner, 24 December): a call
// the vendor turned away, or our own gate never sent, is a try, not a make.
import { AsyncLocalStorage } from "node:async_hooks";

const watching = new AsyncLocalStorage();

/** The gate tells every line it writes. */
export const noteLine = (line) => { watching.getStore()?.push(line); };

/** Runs `fn`, collecting the gate's lines into `lines`. */
export const watch = (lines, fn) => watching.run(lines, fn);

/** True only when nothing was accepted and nothing can have been charged.
 * `mayBeCharged` in usage.mjs holds the same rule for the cap: a 4xx is
 * the vendor turning the request away before any work. */
export function neverAccepted(err, lines) {
  const last = new Map(lines.filter((l) => l.provider !== "anthropic")
    .map((l) => [l.callId, l]));
  if (last.size === 0) {
    return err?.notAccepted === true || err?.name === "UsageRefusal";
  }
  return [...last.values()].every((l) => l.outcome === "error"
    && (l.status ?? 500) < 500);
}
