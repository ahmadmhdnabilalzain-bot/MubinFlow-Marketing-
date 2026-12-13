// Writing a lead: the worker capability, then the shape and the basis
// (all without a request), then the key, then one upsert on the email.
// Once per idempotency key: a repeat returns the first answer and
// sends nothing; a lost answer is never sent again silently.
import { createHash } from "node:crypto";
import {
  marketingHolds, marketingIsKey, marketingOk, marketingParse,
  marketingRefuse,
} from "@payroll/marketing/marketing";
import { lost, openKey, type Ans } from "./call";
import type { CrmCtx } from "./ctx";
import * as hubspot from "./hubspot";
import { LeadInput } from "./lead";
import { once, replay } from "./once";
import { screen, type Verdict } from "./screen";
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
  const held = await holdIfFlagged(ctx, client, c.i, raw);
  return held ?? send(ctx, client, c.i, raw);
}

/** Screening comes before any key or request. A flagged lead is kept
 * whole in the held list with its reasons and nothing is sent. */
async function holdIfFlagged(ctx: CrmCtx, client: string, i: LeadInput,
  raw: unknown): Promise<Awaited<Ans<object>> | undefined> {
  const id = createHash("sha256").update(`${client}\n${i.idempotencyKey}`)
    .digest("hex").slice(0, 16);
  const mine = (await ctx.held.list(client)).find((h) => h.id === id);
  if (mine) return heldAnswer(id, mine.verdict);
  // A key already tried is a retry, not a new sighting: not screened.
  if (await ctx.ledger.get(client, i.idempotencyKey)) return undefined;
  const t = await ctx.o.clock.now();
  if (!t.ok) return marketingRefuse("invalid-input", "no clock");
  const p = i.person;
  const at = Date.parse(t.instant);
  const v = screen(client, { email: p.email, phone: p.phone,
    firstName: p.firstName, lastName: p.lastName, at }, ctx.seen);
  if (!v.held) return undefined;
  await ctx.held.add({ id, client, verdict: v, write: raw,
    lead: { email: p.email, lastName: p.lastName, at } });
  return heldAnswer(id, v);
}

const heldAnswer = (id: string, v: Verdict) => marketingOk({ id,
  held: true, written: false, score: v.score, reasons: v.reasons });

/** The key, then one upsert on the email, once per idempotency key. */
export async function send(ctx: CrmCtx, client: string, i: LeadInput,
  raw: unknown): Ans<object> {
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
