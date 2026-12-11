// Screening at the door: score a lead, and hold the flagged ones for
// the client. Nothing is dropped and nothing is sent to a provider
// here; the host writes only the leads that come back `held: false`.
import { createHash } from "node:crypto";
import { z } from "zod";
import {
  marketingOk, marketingParse, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import type { CrmCtx } from "./ctx";
import { screen } from "./screen";

const Plain = z.string().max(120).regex(/^[^\r\n]*$/);
const Input = z.strictObject({
  email: z.string().min(3).max(254), phone: z.string().max(20).optional(),
  firstName: Plain.optional(), lastName: Plain.optional(),
  country: z.string().length(2).optional(),
  formMs: z.number().int().min(0).optional(),
  at: z.number().int().min(0),
});

const idOf = (client: string, i: z.infer<typeof Input>) =>
  createHash("sha256").update(`${client}\n${i.at}\n${i.email}`)
    .digest("hex").slice(0, 16);

export async function screenLead(ctx: CrmCtx, client: string,
  raw: unknown): Ans<object> {
  const p = marketingParse(Input, raw, "invalid-input");
  if (!p.ok) return p;
  const v = screen(client, p.value, ctx.seen);
  const id = idOf(client, p.value);
  if (v.held) await ctx.held.add({ id, client, lead: p.value,
    verdict: v });
  return marketingOk({ id, score: v.score, held: v.held,
    reasons: v.reasons });
}

export async function heldLeads(ctx: CrmCtx, client: string):
  Ans<object> {
  const list = await ctx.held.list(client);
  return marketingOk({ held: list.map((h) => ({ id: h.id,
    score: h.verdict.score, reasons: h.verdict.reasons,
    lead: h.lead })) });
}

/** The client's decision: the lead leaves the held list, whole. */
export async function releaseLead(ctx: CrmCtx, client: string,
  id: string): Ans<object> {
  const h = await ctx.held.take(client, id);
  return h ? marketingOk({ id, lead: h.lead })
    : marketingRefuse("not-found", "no held lead with that id");
}
