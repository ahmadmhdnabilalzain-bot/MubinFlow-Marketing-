// A lead to write: who, where it came from, and the basis on which the
// client may hold and use it. A lead with no basis is refused before
// any request; `consent` needs when and how it was given, any other
// basis needs the reason in words. This package states a basis the
// client names; it does not judge whether the basis is sound.
import { z } from "zod";
import { Timestamp } from "@payroll/contract";

const ADDR = /^[^\s@<>",;]{1,64}@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
const Plain = z.string().min(1).max(120).regex(/^[^\r\n]+$/);

/** Where a lead came from, in our words (the provider's own source
 * lists differ, so these are written as given). */
export const SOURCES = ["website-form", "whatsapp-message",
  "instagram-message", "comment", "ad-lead-form", "event-registration",
  "referral", "phone-call", "walk-in"] as const;

export const BASES = ["consent", "contract", "legitimate-interest"] as
  const;

const Person = z.strictObject({
  email: z.string().max(254).regex(ADDR),
  firstName: Plain.optional(), lastName: Plain,
  phone: z.string().regex(/^\+[1-9]\d{6,14}$/).optional(),
  company: Plain.optional(),
});

const Basis = z.discriminatedUnion("basis", [
  z.strictObject({ basis: z.literal("consent"), givenAt: Timestamp,
    how: z.enum(["written", "form", "message", "double-opt-in",
      "recorded-spoken"]) }),
  z.strictObject({ basis: z.enum(["contract", "legitimate-interest"]),
    note: z.string().min(10).max(300).regex(/^[^\r\n]+$/) }),
]);

export const LeadInput = z.strictObject({
  idempotencyKey: z.string(),
  provider: z.enum(["hubspot", "zoho"]),
  person: Person,
  source: z.enum(SOURCES),
  /** Free words, such as the campaign or post it came from. */
  sourceDetail: z.string().max(200).regex(/^[^\r\n]*$/).optional(),
  consent: Basis,
});
export type LeadInput = z.infer<typeof LeadInput>;
