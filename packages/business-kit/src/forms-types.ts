// What a client fills in again and again. One language per field:
// a field is Arabic or Latin as given, and `visual` does the rest.
import { z } from "zod";
import { KitRefused } from "./types";

export const FORM_LANGS = ["en", "ar", "both"] as const;
export type FormLang = (typeof FORM_LANGS)[number];
export const MAX_ROWS = 12;

const line = z.string().min(1).max(110);
const party = z.object({ name: z.string().min(1).max(80),
  lines: z.array(line).max(4).default([]) });
const signer = z.object({ name: z.string().min(1).max(60),
  title: z.string().max(60).optional() });
const row = z.object({ description: z.string().min(1).max(110),
  qty: z.number().positive(), unit: z.number().nonnegative() });
const commercial = {
  number: z.string().min(1).max(30), date: z.string().min(1).max(30),
  to: party, rows: z.array(row).min(1).max(MAX_ROWS),
  currency: z.string().min(1).max(8).default("AED"),
  taxRate: z.number().min(0).max(100).optional(),
  taxLabel: z.string().max(30).optional(),
  notes: z.string().max(300).optional(),
};

export const formSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("quotation"), ...commercial,
    validUntil: z.string().max(30).optional() }),
  z.object({ kind: z.literal("invoice"), ...commercial,
    dueDate: z.string().max(30).optional() }),
  z.object({ kind: z.literal("letterhead"),
    date: z.string().max(30).optional(), to: party.optional(),
    subject: z.string().max(110).optional(),
    paragraphs: z.array(z.string().min(1).max(900)).min(1).max(8),
    signatory: signer.optional() }),
  z.object({ kind: z.literal("certificate"), recipient: z.string()
    .min(1).max(60), reason: z.string().min(1).max(160),
    detail: z.string().max(240).optional(), date: z.string().max(30),
    number: z.string().max(30).optional(), signatory: signer.optional() }),
]);

export type FormData = z.infer<typeof formSchema>;
export type FormKind = FormData["kind"];
export const FORM_KINDS: FormKind[] = ["quotation", "invoice",
  "letterhead", "certificate"];

export function parseForm(raw: unknown): FormData {
  const r = formSchema.safeParse(raw);
  if (r.success) return r.data;
  throw new KitRefused(r.error.issues.map(
    (i) => `form ${i.path.join(".") || "(root)"}: ${i.message}`));
}
