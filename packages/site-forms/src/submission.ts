// What a visitor's browser posts, read and made strict. Empty strings
// are absent fields. A phone is written in `+` form (a number starting
// 0 is read as a UAE number). Errors name fields, never their values.
import { z } from "zod";
import { marketingParse } from "@payroll/marketing/marketing";
import { Lang, type FormSpec } from "./spec";

const ADDR = /^[^\s@<>",;]{1,64}@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
const Ms = z.coerce.number().int().min(0).max(8_640_000_000_000_000);

const Raw = z.strictObject({
  formId: z.string().max(60), lang: Lang,
  submissionId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  name: z.string().min(1).max(120).regex(/^[^\r\n]+$/),
  email: z.string().max(254).regex(ADDR),
  phone: z.string().max(30).optional(),
  message: z.string().max(2000).optional(),
  website: z.string().max(200).optional(),
  consent: z.union([z.boolean(), z.string().max(10)]).optional(),
  openedAt: Ms, consentAt: Ms.optional(),
});

export type Submission = {
  formId: string; lang: Lang; submissionId: string; name: string;
  email: string; phone?: string; message?: string; trap?: string;
  consent: boolean; openedAt: number; consentAt?: number;
};

/** A phone number in `+` form, or nothing if it cannot be made one. */
export function plusPhone(raw: string): string | undefined {
  const d = raw.trim().replace(/[\s\-().]/g, "");
  const p = d.startsWith("00") ? `+${d.slice(2)}`
    : /^0[1-9]\d{7,9}$/.test(d) ? `+971${d.slice(1)}` : d;
  return /^\+[1-9]\d{6,14}$/.test(p) ? p : undefined;
}

/** Who the CRM files it under: the last word is the last name. */
export function splitName(name: string):
{ firstName?: string; lastName: string } {
  const w = name.trim().split(/\s+/);
  const lastName = w.pop() as string;
  return w.length ? { firstName: w.join(" "), lastName } : { lastName };
}

const ticked = (c: unknown) => c === true
  || (typeof c === "string" && ["on", "yes", "true"].includes(c));
const drop = (o: Record<string, unknown>) => Object.fromEntries(
  Object.entries(o).filter(([k, v]) => v !== "" || k === "website"));

/** Reads a post for this form; the refusal names fields only. */
export function readSubmission(spec: FormSpec, raw: unknown):
{ ok: true; s: Submission } | { ok: false; message: string } {
  const p = marketingParse(Raw, typeof raw === "object" && raw
    ? drop(raw as Record<string, unknown>) : raw, "invalid-input");
  if (!p.ok) return { ok: false, message: p.message };
  const v = p.value;
  const phone = spec.phone === "off" || v.phone === undefined
    ? undefined : plusPhone(v.phone);
  const missing = (spec.phone === "required" && !phone)
    || (spec.phone !== "off" && v.phone !== undefined && !phone)
    || (spec.message === "required" && !v.message);
  if (missing) return { ok: false, message: "phone or message: "
    + "missing or not valid" };
  return { ok: true, s: { formId: v.formId, lang: v.lang,
    submissionId: v.submissionId, name: v.name, email: v.email,
    ...(phone ? { phone } : {}),
    ...(v.message && spec.message !== "off" ? { message: v.message } : {}),
    ...(v.website ? { trap: v.website } : {}),
    consent: ticked(v.consent), openedAt: v.openedAt,
    ...(v.consentAt !== undefined ? { consentAt: v.consentAt } : {}) } };
}
