// One conversion, described once; each platform builder maps it.
import { z } from "zod";

const Item = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
  quantity: z.number().int().positive().default(1),
  price: z.number().nonnegative().optional(),
});

export const ConversionEvent = z.object({
  /** purchase, lead, add_to_cart, begin_checkout, view_content, signup */
  name: z.enum([
    "purchase", "lead", "add_to_cart", "begin_checkout",
    "view_content", "signup",
  ]),
  /** The same id the browser tag sends for the same action. */
  eventId: z.string().min(8),
  /** Unix seconds. */
  time: z.number().int().positive(),
  url: z.string().url(),
  value: z.number().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  /** Needed for a purchase: also the GA4 de-duplication key. */
  transactionId: z.string().optional(),
  items: z.array(Item).default([]),
  contact: z.record(z.string(), z.string()).default({}),
  /** Browser signals the site passes through. */
  signals: z.object({
    ip: z.string().optional(),
    userAgent: z.string().optional(),
    fbp: z.string().optional(),
    fbc: z.string().optional(),
    gaClientId: z.string().optional(),
    gaSessionId: z.string().optional(),
  }).default({}),
});
export type ConversionEvent = z.infer<typeof ConversionEvent>;

export function check(e: ConversionEvent): string[] {
  const bad: string[] = [];
  if (e.name === "purchase") {
    if (e.value === undefined) bad.push("purchase needs a value");
    if (!e.currency) bad.push("purchase needs a currency");
    if (!e.transactionId) bad.push("purchase needs a transaction id");
  }
  return bad;
}
