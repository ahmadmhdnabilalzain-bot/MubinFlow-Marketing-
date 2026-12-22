// A form on a client's site: who owns it, which languages it speaks,
// which optional fields it asks and where an enquiry goes. The spec is
// data; the block (`block.ts`) and the handler (`submit.ts`) read it.
import { z } from "zod";

export const Lang = z.enum(["en", "ar"]);
export type Lang = z.infer<typeof Lang>;
const Plain = z.string().min(1).max(120).regex(/^[^\r\n<>]+$/);
const Ask = z.enum(["off", "optional", "required"]);
const ADDR = /^[^\s@<>",;]{1,64}@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;

export const FormSpec = z.strictObject({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,40}$/),
  client: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  /** The business named in the consent line, in each language. */
  business: z.strictObject({ en: Plain, ar: Plain }),
  languages: z.array(Lang).min(1).max(2),
  /** The line the page's tick box shows, when the page writes its own:
   * the note to the client quotes what the visitor agreed to. */
  consentText: z.strictObject({ en: z.string().min(1).max(600),
    ar: z.string().min(1).max(600) }).optional(),
  /** Where the page posts: an https address or a path on the site. */
  action: z.string().max(300).regex(/^(https:\/\/|\/)[^\s"'<>]+$/),
  phone: Ask.default("optional"),
  message: Ask.default("optional"),
  destination: z.enum(["crm", "inbox", "both"]),
  crm: z.strictObject({ provider: z.enum(["hubspot", "zoho"]) })
    .optional(),
  inbox: z.strictObject({ to: z.string().max(254).regex(ADDR) })
    .optional(),
}).refine((s) => s.destination === "inbox" || s.crm !== undefined,
{ message: "a CRM destination needs its provider" })
  .refine((s) => s.destination === "crm" || s.inbox !== undefined,
    { message: "an inbox destination needs its address" });
export type FormSpec = z.infer<typeof FormSpec>;
