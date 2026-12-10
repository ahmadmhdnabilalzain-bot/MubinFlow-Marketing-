// An instant form (Meta's "lead gen form"): the questions, the
// privacy link and the thank-you screen, checked before any call and
// turned into the fields of `POST /{page-id}/leadgen_forms`.
// Page (read 2026-12-10): Page, Leadgen Forms reference
// (developers.facebook.com/docs/graph-api/reference/page/
// leadgen_forms/): `name` and `questions` required; `privacy_policy`
// {url, link_text up to 70 characters}; `thank_you_page` {title
// required, body, button_text}; `follow_up_action_url`; `locale`.
// Stricter than the page: a form here must carry its privacy link
// and a thank-you screen, so a lead is never taken without them.
import { z } from "zod";

const text = (n: number) => z.string().trim().min(1).max(n);
const https = z.string().max(2000).regex(/^https:\/\/[^\s"'<>]+$/);

/** The question types a form here may ask: the common contact ones.
 * `CUSTOM` carries its own key and label. */
export const QUESTION_TYPES = ["FULL_NAME", "FIRST_NAME", "LAST_NAME",
  "EMAIL", "PHONE", "WHATSAPP_NUMBER", "CITY", "COUNTRY", "COMPANY_NAME",
  "JOB_TITLE", "CUSTOM"] as const;

const Question = z.strictObject({
  type: z.enum(QUESTION_TYPES),
  key: z.string().regex(/^[a-z][a-z0-9_]{1,40}$/).optional(),
  label: text(80).optional(),
});

/** A new form to make on the Page. */
export const LeadForm = z.strictObject({
  name: text(100),
  locale: z.enum(["AR_AR", "EN_GB", "EN_US"]).default("EN_GB"),
  questions: z.array(Question).min(1).max(15),
  privacyUrl: https, privacyText: text(70),
  thankYou: z.strictObject({ title: text(60), body: text(300),
    buttonText: text(30).optional() }),
  followUpUrl: https,
});
export type LeadForm = z.infer<typeof LeadForm>;

/** What is wrong with a form's questions, if anything. */
export function questionsOk(f: LeadForm): string | undefined {
  const keys = new Set<string>();
  for (const q of f.questions) {
    if (q.type === "CUSTOM" && (!q.key || !q.label)) return "a CUSTOM "
      + "question needs its key and its label";
    if (q.type !== "CUSTOM" && (q.key || q.label)) return "only a "
      + "CUSTOM question carries a key or a label";
    const k = q.key ?? q.type;
    if (keys.has(k)) return `the question "${k}" is asked twice`;
    keys.add(k);
  }
  return f.questions.some((q) => q.type === "EMAIL"
    || q.type === "PHONE" || q.type === "WHATSAPP_NUMBER") ? undefined
    : "a form must ask for an email, a phone or a WhatsApp number";
}

/** The form fields of the create call. */
export function leadFormFields(f: LeadForm): Record<string, string> {
  return { name: f.name, locale: f.locale,
    questions: JSON.stringify(f.questions.map((q) => ({ type: q.type,
      ...(q.key ? { key: q.key } : {}),
      ...(q.label ? { label: q.label } : {}) }))),
    privacy_policy: JSON.stringify({ url: f.privacyUrl,
      link_text: f.privacyText }),
    thank_you_page: JSON.stringify({ title: f.thankYou.title,
      body: f.thankYou.body, ...(f.thankYou.buttonText
        ? { button_text: f.thankYou.buttonText } : {}) }),
    follow_up_action_url: f.followUpUrl };
}
