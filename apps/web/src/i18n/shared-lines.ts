// Lines the page shares with the services: each is written once, so
// what a client reads and what the team is told they read are the same.
import { MARKETING_PAST_ALLOWANCE_LINE } from "@payroll/contract";

export function withSharedLines<M extends { refusal: object }>(
  messages: M, locale: "en" | "ar"): M {
  return { ...messages, refusal: { ...messages.refusal,
    "request-routing": MARKETING_PAST_ALLOWANCE_LINE[locale] } };
}
