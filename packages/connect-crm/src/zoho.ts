// Zoho CRM v8, read 2026-12-10 at zoho.com/crm/developer/docs/api/v8
// (get-records: `fields` required, `per_page` to 200, `page_token`
// and `info.more_records`; upsert-records: `POST /{module}/upsert`
// with `duplicate_check_fields` (Leads: Email), 100 records a call,
// `trigger: []` runs no workflows; header `Zoho-oauthtoken`).
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { call, tidy, type Ans, type Json } from "./call";
import { ZOHO_FIELDS, type CrmCtx, type LeadFields } from "./ctx";
import type { LeadInput } from "./lead";
import type { Page } from "./page";

const auth = (k: string) => `Zoho-oauthtoken ${k}`;
export const zfields = (ctx: CrmCtx): LeadFields =>
  ({ ...ZOHO_FIELDS, ...ctx.o.zohoFields });

/** Zoho has one API host for each data centre; the host passes the
 * `api_domain` its token answer gave. Only https `www.zohoapis.*`. */
export function apiBase(ctx: CrmCtx): string {
  const d = ctx.o.zohoApiDomain ?? "https://www.zohoapis.com";
  return /^https:\/\/www\.zohoapis\.[a-z]+(\.[a-z]+)?$/.test(d) ? d
    : "https://www.zohoapis.com";
}
const str = (v: unknown) => v === null || v === undefined ? undefined
  : typeof v === "object" ? tidy((v as Json).name) : tidy(v);

const CONTACT = ["First_Name", "Last_Name", "Email", "Phone",
  "Created_Time", "Modified_Time"];
const DEAL = ["Deal_Name", "Amount", "Stage", "Pipeline", "Closing_Date",
  "Created_Time", "Modified_Time"];

async function listPage(ctx: CrmCtx, client: string, key: string,
  module: string, fields: string[], cursor: string | undefined):
  Ans<{ rows: Json[]; next: string | undefined }> {
  const q = new URLSearchParams({ fields: fields.join(","),
    per_page: "200" });
  if (cursor) q.set("page_token", cursor);
  const a = await call(ctx, client, "zoho", auth(key), { method: "GET",
    url: `${apiBase(ctx)}/crm/v8/${module}?${q}` });
  if (!a.ok) return a;
  const more = a.json.info?.more_records === true
    && typeof a.json.info?.next_page_token === "string";
  return marketingOk({ rows: (a.json.data ?? []) as Json[],
    next: more ? a.json.info.next_page_token as string : undefined });
}

export async function contactsPage(ctx: CrmCtx, client: string,
  key: string, cursor: string | undefined): Ans<Page<object>> {
  const f = zfields(ctx);
  const a = await listPage(ctx, client, key, "Contacts",
    [...CONTACT, f.source], cursor);
  if (!a.ok) return a;
  return marketingOk({ next: a.next, items: a.rows.map((r) => ({
    id: String(r.id), email: str(r.Email), firstName: str(r.First_Name),
    lastName: str(r.Last_Name), phone: str(r.Phone),
    source: str(r[f.source]), createdAt: str(r.Created_Time),
    updatedAt: str(r.Modified_Time) })) });
}

export async function dealsPage(ctx: CrmCtx, client: string, key: string,
  cursor: string | undefined): Ans<Page<object>> {
  const a = await listPage(ctx, client, key, "Deals", DEAL, cursor);
  if (!a.ok) return a;
  return marketingOk({ next: a.next, items: a.rows.map((r) => ({
    id: String(r.id), name: str(r.Deal_Name),
    amount: typeof r.Amount === "number" ? r.Amount : undefined,
    stage: str(r.Stage), pipeline: str(r.Pipeline),
    closeDate: str(r.Closing_Date), createdAt: str(r.Created_Time),
    updatedAt: str(r.Modified_Time) })) });
}

export function leadRecord(i: LeadInput, f: LeadFields): Json {
  const c = i.consent;
  const p = i.person;
  return { Last_Name: p.lastName, Email: p.email,
    ...(p.firstName ? { First_Name: p.firstName } : {}),
    ...(p.phone ? { Phone: p.phone } : {}),
    ...(p.company ? { Company: p.company } : {}),
    [f.source]: i.source, [f.basis]: c.basis,
    ...(i.sourceDetail ? { [f.sourceDetail]: i.sourceDetail } : {}),
    ...(c.basis === "consent" ? { [f.consentAt]: c.givenAt,
      [f.consentHow]: c.how } : { [f.basisNote]: c.note }) };
}

/** One lead, upserted on its email; no workflow is triggered. */
export async function upsertLead(ctx: CrmCtx, client: string, key: string,
  i: LeadInput): Ans<{ id: string; action: string }> {
  const a = await call(ctx, client, "zoho", auth(key), { method: "POST",
    url: `${apiBase(ctx)}/crm/v8/Leads/upsert`, json: {
      data: [leadRecord(i, zfields(ctx))],
      duplicate_check_fields: ["Email"], trigger: [] } });
  if (!a.ok) return a;
  const d = (a.json.data as Json[] | undefined)?.[0];
  if (!d || d.status !== "success") return marketingRefuse(
    "platform-error", `Zoho CRM said: ${tidy(d?.code ?? "no record")} `
    + tidy(d?.message ?? ""));
  return marketingOk({ id: String(d.details?.id ?? ""),
    action: d.action === "insert" ? "created" : d.action === "update"
      ? "updated" : "written" });
}
