// The submit handler: one enquiry from a form on a built site to the
// client's CRM, inbox or both. In order: the post is read; the form and
// language are the spec's; the spam guard; the consent tick and its
// time; then each door gets the enquiry once (the connectors act once
// per key, so a visitor's resend never doubles it). Nothing is kept
// here: no store, no log, no copy. A door that fails is named in a
// hold. A door's refusal is final for its key (the connectors never
// repeat a request), so a resend after a hold takes a fresh
// submission id, which a reloaded page does by itself; the CRM write
// is an upsert on the email, so a second try makes no second contact.
import { marketingHolds } from "@payroll/marketing/capability";
import type { MarketingClock } from "@payroll/marketing/marketing";
import { hasCard } from "./card";
import { judgeSpam } from "./guard";
import { refuse, type Doors, type SubmitAnswer } from "./answer";
import { handOver } from "./hand-over";
import { FormSpec, type Lang } from "./spec";
import { readSubmission } from "./submission";

const SKEW_MS = 5 * 60_000;
const DAY_MS = 24 * 3_600_000;

async function nowMs(c: MarketingClock): Promise<number | undefined> {
  const t = await c.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

async function handle(spec: FormSpec, d: Doors, raw: unknown):
  Promise<SubmitAnswer> {
  const lang = spec.languages[0] as Lang;
  if (!marketingHolds(d.cap, "worker")) return refuse("not-permitted",
    "invalid", lang, { message: "the action worker alone submits" });
  const r = readSubmission(spec, raw);
  if (!r.ok) return refuse("invalid-input", "invalid", lang,
    { message: r.message });
  const s = r.s;
  if (s.formId !== spec.id || !spec.languages.includes(s.lang)) {
    return refuse("wrong-form", "wrong-form", lang);
  }
  if ([s.name, s.email, s.phone, s.message].some((v) => v && hasCard(v))) {
    return refuse("card-number", "card", s.lang);
  }
  const now = await nowMs(d.clock);
  if (now === undefined) return refuse("platform-error", "held", s.lang,
    { message: "the clock gave no time, so nothing was handed over" });
  const spam = judgeSpam({ trap: s.trap, openedAt: s.openedAt, now,
    name: s.name, message: s.message });
  if (spam.spam) return refuse("spam", "spam", s.lang,
    { reasons: spam.reasons });
  const at = s.consentAt;
  if (!s.consent || at === undefined) return refuse("no-consent",
    "no-consent", s.lang);
  if (at > now + SKEW_MS || at < now - DAY_MS) return refuse(
    "invalid-input", "invalid", s.lang, { message: "consentAt: out "
    + "of range" });
  return handOver(spec, d, s, at, new Date(now).toISOString(),
    spam.doubts);
}

/** The handler for one form. It holds the spec and the doors only. */
export function createFormHandler(specRaw: unknown, doors: Doors) {
  const spec = FormSpec.parse(specRaw);
  return { submit: async (raw: unknown): Promise<SubmitAnswer> => {
    try { return await handle(spec, doors, raw); } catch {
      return refuse("invalid-input", "invalid", spec.languages[0] as Lang,
        { message: "that post could not be read" });
    }
  } };
}
