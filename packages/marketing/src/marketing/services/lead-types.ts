// A lead record made from a message or a comment, for the CRM
// hand-off (CB49). It carries its source and its consent basis; the
// CRM connector writes it, idempotent by `key`. Nothing here sends.
import { z } from "zod";

export const MARKETING_LEAD_CONSENT_BASES = [
  "contact-request", "consent-given", "existing-customer",
  "legitimate-interest-reviewed",
] as const;

export const MarketingLeadRecord = z.object({
  /** Idempotency key: the same message always gives the same key. */
  key: z.string().min(8),
  client: z.string().min(1),
  source: z.object({
    channel: z.enum(["instagram", "facebook", "tiktok", "linkedin",
      "whatsapp", "email", "web-form", "other"]),
    kind: z.enum(["message", "comment"]),
    ref: z.string().min(1),
    at: z.string().min(10),
  }).strict(),
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[0-9 ()-]{7,20}$/).optional(),
  handle: z.string().min(1).max(100).optional(),
  /** The words the person wrote, kept short for the reader. */
  note: z.string().max(500),
  interest: z.string().min(1).max(200).optional(),
  consent: z.object({
    basis: z.enum(MARKETING_LEAD_CONSENT_BASES),
    at: z.string().min(10),
  }).strict(),
}).strict();
export type MarketingLeadRecord = z.infer<typeof MarketingLeadRecord>;

export type MarketingLeadInput = {
  client: string;
  channel: MarketingLeadRecord["source"]["channel"];
  kind: "message" | "comment";
  ref: string; at: string; text: string;
  name?: string; handle?: string;
  /** The basis the host has on record; omitted means none. */
  basis?: MarketingLeadRecord["consent"]["basis"];
};

export type MarketingLeadAnswer =
  | { ok: true; lead: MarketingLeadRecord }
  | { ok: false; code: "no-contact" | "no-consent-basis" | "bad-lead";
    message: string };
