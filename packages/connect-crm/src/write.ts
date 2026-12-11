// Writing a lead: the worker capability, then the shape and the basis
// (all without a request), then the key, then one upsert on the email.
// Once per idempotency key: a repeat returns the first answer and
// sends nothing; a lost answer is never sent again silently.
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse,
} from "@payroll/marketing/marketing";
import { lost, openKey, type Ans } from "./call";
import type { CrmCtx } from "./ctx";
import * as hubspot from "./hubspot";
import { LeadInput } from "./lead";
import { once, replay } from "./once";
import * as zoho from "./zoho";

const bad = (m: string) => marketingRefuse("invalid-input", m);

/** Everything that needs no request: the capability, the key, a
 * replay, the basis and the shape. */
async function prepare(ctx: CrmCtx, cap: unknown, client: string,
  raw: unknown): Promise<{ i: LeadInput } | { done: Awaited<Ans<object>> }> {
  if (!marketingHolds(cap, "worker")) return done(marketingRefuse(
    "not-permitted", "the action worker alone writes"));
  const key = (raw as { idempotencyKey?: unknown } | null)
    ?.idempotencyKey;
  if (!marketingIsKey(key)) return done(bad("idempotency key"));
  const seen = await replay(ctx, client, key, "lead", raw);
  if (seen) return done(seen);
  if (!(raw as { consent?: unknown }).consent) return done(
    marketingRefuse("no-consent-basis", "a lead needs the basis on "
    + "which the client holds it (consent with when and how, or the "
    + "reason in words)"));
  const p = marketingParse(LeadInput, raw, "invalid-input");
  return p.ok ? { i: p.value } : done(p);
}
const done = (a: Awaited<Ans<object>>) => ({ done: a });

export async function writeLead(ctx: CrmCtx, cap: unknown, client: string,
  raw: unknown): Ans<object> {
  const c = await prepare(ctx, cap, client, raw);
  if ("done" in c) return c.done;
  const i = c.i;
  const k = await openKey(ctx, client, i.provider);
  if (!k.ok) return k;
  return once(ctx, client, i.idempotencyKey, "lead", raw, async (m) => {
    await m.pending();
    const a = i.provider === "hubspot"
      ? await hubspot.upsertLead(ctx, client, k.key, i)
      : await zoho.upsertLead(ctx, client, k.key, i);
    if (a.ok) return marketingOk({ provider: i.provider, id: a.id,
      action: a.action, source: i.source, basis: i.consent.basis });
    return lost(a.message, i.provider) ? marketingRefuse(
      "outcome-unknown", `${a.message}. It is not sent again with this `
      + "key; read the record back before using a new one.") : a;
  });
}
