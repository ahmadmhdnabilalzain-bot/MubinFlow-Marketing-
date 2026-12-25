// The hand-over: the enquiry goes to each door the form names, once
// per key. The keys come from the form and the submission, so a resend
// of the same post replays at the connector and never doubles. The CRM
// door screens first: a flagged lead is held for the client by the
// connector (not dropped) and the visitor is thanked all the same, so
// the screen teaches no one how to pass it.
import { consentLine } from "./consent";
import {
  refuse, type Doors, type Door, type Handed, type SubmitAnswer,
} from "./answer";
import type { InboxNote } from "./ports";
import type { FormSpec } from "./spec";
import { splitName, type Submission } from "./submission";

type Loose = { ok: boolean; code?: string; held?: boolean;
  id?: unknown };
type Step = { ok: true; handed: Handed } | { ok: false;
  failed: { door: Door; reason: string } };
/** The browser mints the submission id, so two visitors could arrive
 * with one: what they sent is part of the key, and only a resend of
 * the same enquiry shares it. Within the 120 the connectors take. */
async function key(door: string, s: Submission): Promise<string> {
  const said = JSON.stringify([s.formId, s.submissionId, s.name,
    s.email, s.phone ?? "", s.message ?? ""]);
  const hash = await crypto.subtle.digest("SHA-256",
    new TextEncoder().encode(said));
  const tail = [...new Uint8Array(hash).slice(0, 8)]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  const head = `form-${door}-${s.formId}-${s.submissionId}`
    .toLowerCase().slice(0, 103).replace(/-+$/, "");
  return `${head}-${tail}`;
}

async function toCrm(spec: FormSpec, d: Doors, s: Submission, at: number,
  doubts: string[]): Promise<Step> {
  if (!d.crm || !spec.crm) return { ok: false, failed: { door: "crm",
    reason: "no-door" } };
  const a = await d.crm.writeLead(d.cap, spec.client, {
    idempotencyKey: await key("crm", s), provider: spec.crm.provider,
    person: { email: s.email, ...splitName(s.name),
      ...(s.phone ? { phone: s.phone } : {}) },
    source: "website-form",
    sourceDetail: doubts.length ? `${s.formId} (please check)` : s.formId,
    consent: { basis: "consent", givenAt: new Date(at).toISOString(),
      how: "form" } }) as Loose;
  if (!a.ok) return { ok: false, failed: { door: "crm",
    reason: a.code ?? "refused" } };
  return { ok: true, handed: a.held
    ? { door: "crm", state: "held-for-client" }
    : { door: "crm", state: "written", ref: String(a.id ?? "") } };
}

async function noteFor(spec: FormSpec, s: Submission, at: number,
  now: string, doubts: string[]): Promise<InboxNote> {
  const line = (k: string, v?: string) => v ? [`${k}: ${v}`] : [];
  return { idempotencyKey: await key("inbox", s), to: spec.inbox?.to ?? "",
    subject: `${doubts.length ? "Please check: " : ""}`
      + `New enquiry from your website form ${spec.id}`,
    text: ["A visitor sent this enquiry.", ...(doubts.length
      ? [`It may be automatic: ${doubts.join(", ")}.`] : []), "",
      ...line("Name", s.name),
      ...line("Email", s.email), ...line("Phone", s.phone),
      ...line("Message", s.message), "",
      `Consent ticked at ${new Date(at).toISOString()}; `
      + `received ${now}.`, `The line they agreed to: `
      + consentLine(spec, s.lang), "", "Stop these notices: "
      + "{unsubscribe}"].join("\n") };
}

async function toInbox(spec: FormSpec, d: Doors, s: Submission,
  at: number, now: string, doubts: string[]): Promise<Step> {
  if (!d.inbox || !spec.inbox) return { ok: false, failed: {
    door: "inbox", reason: "no-door" } };
  const a = await d.inbox.deliver(d.cap, spec.client,
    await noteFor(spec, s, at, now, doubts));
  return a.ok ? { ok: true, handed: { door: "inbox",
    state: "delivered", ref: a.ref } }
    : { ok: false, failed: { door: "inbox", reason: a.code } };
}

export async function handOver(spec: FormSpec, d: Doors, s: Submission,
  at: number, now: string, doubts: string[] = []): Promise<SubmitAnswer> {
  const steps: Step[] = [];
  if (spec.destination !== "inbox") steps.push(await toCrm(spec, d, s, at,
    doubts));
  if (spec.destination !== "crm") {
    steps.push(await toInbox(spec, d, s, at, now, doubts));
  }
  const handed = steps.flatMap((x) => x.ok ? [x.handed] : []);
  const failed = steps.flatMap((x) => x.ok ? [] : [x.failed]);
  if (failed.length) return refuse("held", "held", s.lang, { message:
    `held: ${failed.map((f) => `${f.door} (${f.reason})`).join(", ")}`,
  hold: { failed, handed } });
  return { ok: true, notice: refuse("held", "received", s.lang).notice,
    receipt: { formId: s.formId, submissionId: s.submissionId, at: now,
      doors: handed } };
}
