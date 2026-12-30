// What the gate wrote during one render (the owner, 24 December): a call
// the vendor turned away, or our own gate never sent, is a try, not a make.
import { AsyncLocalStorage } from "node:async_hooks";

const watching = new AsyncLocalStorage();

/** The gate tells every line it writes, to every watcher around it. */
export const noteLine = (line) => {
  for (const lines of watching.getStore() ?? []) lines.push(line);
};

/** Runs `fn`, collecting the gate's lines into `lines`. */
export const watch = (lines, fn) => watching.run(
  [...watching.getStore() ?? [], lines], fn);

/** True from the paid door's "about to send" line on: a call that may have
 * been charged. Claude's own seats are not paid makes (LEDGER 4ui). */
export const paidSent = (err, lines) => lines
  .some((l) => l.provider !== "anthropic") && !neverAccepted(err, lines);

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
