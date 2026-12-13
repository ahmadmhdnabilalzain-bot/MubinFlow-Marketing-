// The one-field write, with the re-read that proves it, and the
// journal line that keeps the old value. Shared by apply and rollback.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { wp, type Ans } from "./call";
import type { Change } from "./changes";
import type { Ctx, Entry } from "./ctx";
import { bodyOf, routeOf, valueOf, type Target } from "./fields";
import { record } from "./read";

export type Step = { id: string; status: "applied" | "reverted"
  | "refused" | "skipped"; code?: string; message?: string };

export async function stamp(ctx: Ctx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : new Date(0).toISOString();
}

export async function note(ctx: Ctx, client: string, setId: string,
  c: Change, status: Entry["status"], extra?: Entry["extra"]) {
  await ctx.journal.put(client, { setId, changeId: c.id, kind: c.kind,
    target: c.target, field: c.field, before: c.before, after: c.after,
    status, at: await stamp(ctx), ...(extra ? { extra } : {}) });
}

export async function read(ctx: Ctx, client: string, c: Change):
Ans<{ value: string }> {
  const r = await record(ctx, client, c.target as Target);
  if (!r.ok) return r;
  const v = valueOf(r.data, c.field);
  return v === undefined ? marketingRefuse("not-exposed",
    `the site no longer shows ${c.field}`) : marketingOk({ value: v });
}

/** Writes `to`, then reads it back. The write's own answer is not
 * trusted: a timeout may still have written, so the re-read decides. */
export async function put(ctx: Ctx, client: string, c: Change,
  to: string): Ans<object> {
  const w = await wp(ctx, client, { method: "POST",
    route: routeOf(c.target as Target), body: bodyOf(c.field, to) });
  const r = await read(ctx, client, c);
  if (r.ok && r.value === to) return marketingOk();
  if (!w.ok) return w;
  return marketingRefuse("platform-error", r.ok ? `the site was written `
    + `but reads back differently (${c.field}); check the page` : r.message);
}
