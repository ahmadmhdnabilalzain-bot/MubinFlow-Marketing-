// HubSpot, read 2026-12-10 at developers.hubspot.com (the contacts API
// guide: list `GET /crm/v3/objects/contacts`, `limit` to 100, paging in
// `paging.next.after`, batch upsert `POST .../contacts/batch/upsert`
// with `idProperty`; usage guidelines: private-app bearer token, 429
// with rate-limit headers). Host api.hubapi.com.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { call, tidy, type Ans, type Json } from "./call";
import { HUBSPOT_FIELDS, type CrmCtx, type LeadFields } from "./ctx";
import type { LeadInput } from "./lead";
import type { Page } from "./page";

const HOST = "https://api.hubapi.com";
const auth = (k: string) => `Bearer ${k}`;
export const hsFields = (ctx: CrmCtx): LeadFields =>
  ({ ...HUBSPOT_FIELDS, ...ctx.o.hubspotFields });

const DEAL_PROPS = ["dealname", "amount", "dealstage", "pipeline",
  "closedate"];
const num = (v: unknown) => v === null || v === undefined || v === ""
  || Number.isNaN(Number(v)) ? undefined : Number(v);
const str = (v: unknown) => v === null || v === undefined ? undefined
  : tidy(v);

function list(ctx: CrmCtx, client: string, key: string, kind: string,
  props: string[], cursor: string | undefined): Ans<{ json: Json;
    status: number }> {
  const q = new URLSearchParams({ limit: "100",
    properties: props.join(",") });
  if (cursor) q.set("after", cursor);
  return call(ctx, client, "hubspot", auth(key), { method: "GET",
    url: `${HOST}/crm/v3/objects/${kind}?${q}` });
}

const after = (j: Json): string | undefined =>
  typeof j.paging?.next?.after === "string" ? j.paging.next.after
    : undefined;

export async function contactsPage(ctx: CrmCtx, client: string,
  key: string, cursor: string | undefined): Ans<Page<object>> {
  const f = hsFields(ctx);
  const a = await list(ctx, client, key, "contacts", ["email",
    "firstname", "lastname", "phone", "company", f.source], cursor);
  if (!a.ok) return a;
  const rs = (a.json.results ?? []) as Json[];
  return marketingOk({ next: after(a.json), items: rs.map((r) => ({
    id: String(r.id), email: str(r.properties?.email),
    firstName: str(r.properties?.firstname),
    lastName: str(r.properties?.lastname),
    phone: str(r.properties?.phone), company: str(r.properties?.company),
    source: str(r.properties?.[f.source]),
    createdAt: str(r.createdAt), updatedAt: str(r.updatedAt) })) });
}

export async function dealsPage(ctx: CrmCtx, client: string, key: string,
  cursor: string | undefined): Ans<Page<object>> {
  const a = await list(ctx, client, key, "deals", DEAL_PROPS, cursor);
  if (!a.ok) return a;
  const rs = (a.json.results ?? []) as Json[];
  return marketingOk({ next: after(a.json), items: rs.map((r) => ({
    id: String(r.id), name: str(r.properties?.dealname),
    amount: num(r.properties?.amount), stage: str(r.properties?.dealstage),
    pipeline: str(r.properties?.pipeline),
    closeDate: str(r.properties?.closedate),
    createdAt: str(r.createdAt), updatedAt: str(r.updatedAt) })) });
}

/** The properties a lead writes: the person, then where it came from
 * and the basis, in the client's own fields. */
export function leadProps(i: LeadInput, f: LeadFields):
Record<string, string> {
  const c = i.consent;
  const p = i.person;
  return { email: p.email, lastname: p.lastName,
    ...(p.firstName ? { firstname: p.firstName } : {}),
    ...(p.phone ? { phone: p.phone } : {}),
    ...(p.company ? { company: p.company } : {}),
    [f.source]: i.source, [f.basis]: c.basis,
    ...(i.sourceDetail ? { [f.sourceDetail]: i.sourceDetail } : {}),
    ...(c.basis === "consent" ? { [f.consentAt]: c.givenAt,
      [f.consentHow]: c.how } : { [f.basisNote]: c.note }) };
}

/** One lead, upserted on its email: a repeat updates, never doubles. */
export async function upsertLead(ctx: CrmCtx, client: string, key: string,
  i: LeadInput): Ans<{ id: string; action: string }> {
  const a = await call(ctx, client, "hubspot", auth(key), {
    method: "POST", url: `${HOST}/crm/v3/objects/contacts/batch/upsert`,
    json: { inputs: [{ idProperty: "email", id: i.person.email,
      properties: leadProps(i, hsFields(ctx)) }] } });
  if (!a.ok) return a;
  const r = (a.json.results as Json[] | undefined)?.[0];
  const bad = (a.json.errors as Json[] | undefined)?.[0];
  if (!r || bad || a.status === 207) return marketingRefuse(
    "platform-error", `HubSpot said: ${tidy(bad?.message
      ?? "no record came back")}`);
  return marketingOk({ id: String(r.id), action: r.new === true
    ? "created" : r.new === false ? "updated" : "written" });
}
