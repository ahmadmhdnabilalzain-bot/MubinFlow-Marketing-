// Names the job, step and role of a model call (the door, LEDGER 4sk).
// The gateway is loaded by its file address: the bundler must not read
// it, and the unbundled callers must share this one context.
import path from "node:path";
import { pathToFileURL } from "node:url";

type Gateway = typeof import("../../../../tools/lib/usage.mjs");

export async function withUsage<T>(
  ctx: Parameters<Gateway["withUsage"]>[0],
  fn: () => Promise<T>): Promise<T> {
  const file = path.join(process.cwd(), "..", "..", "tools", "lib",
    "usage.mjs");
  const m = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(file).href) as Gateway;
  return await m.withUsage(ctx, fn) as T;
}
