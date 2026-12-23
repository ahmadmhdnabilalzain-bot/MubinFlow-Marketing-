// The contact block's form. A built page posts the enquiry to the
// client's own address, in the shape site-forms reads and with its
// consent line; without that address a page is refused at build time.
// A preview draws the same fields and sends nothing.
import { consentLine, FormSpec, notice } from "@payroll/marketing-site-forms";
import type { MarketingBlockCtx } from "./types";
import { esc } from "./html";

const WORDS = {
  en: { phone: "Phone number", trap: "Leave this empty",
    consent: "I agree that you may use these details to reply to me." },
  ar: { phone: "رقم الهاتف", trap: "اتركه فارغًا",
    consent: "أوافق على استخدام هذه البيانات للرد عليّ." },
} as const;

const req = (ask: string): string => ask === "required" ? " required" : "";

function fields(c: MarketingBlockCtx, phone: string,
  message: string): string {
  const f = c.t.form;
  return `<label>${esc(f.name)}<input name="name" autocomplete="name" `
    + `maxlength="120" required></label><label>${esc(f.email)}<input `
    + `name="email" type="email" autocomplete="email" maxlength="254" `
    + `required></label>`
    + (phone === "off" ? "" : `<label>${WORDS[c.lang].phone}<input `
      + `name="phone" type="tel" autocomplete="tel" maxlength="30"`
      + `${req(phone)}></label>`)
    + (message === "off" ? "" : `<label>${esc(f.message)}<textarea `
      + `name="message" rows="4" maxlength="2000"${req(message)}>`
      + `</textarea></label>`);
}

const hidden = (name: string, value = ""): string =>
  `<input type="hidden" name="${name}" value="${esc(value)}">`;

/** What the receiver needs besides the visitor's own words. */
function extras(c: MarketingBlockCtx, id: string): string {
  return `<div class="mf-trap" aria-hidden="true" style="position:`
    + `absolute;inset-inline-start:0;width:1px;height:1px;overflow:`
    + `hidden;clip-path:inset(50%);white-space:nowrap"><label>`
    + `${WORDS[c.lang].trap}<input name="website" tabindex="-1" `
    + `autocomplete="off"></label></div>`
    + hidden("formId", id) + hidden("lang", c.lang)
    + hidden("submissionId") + hidden("openedAt") + hidden("consentAt");
}

const tail = (c: MarketingBlockCtx, consent: string): string =>
  `<label class="mf-consent"><input type="checkbox" name="consent" `
  + `value="yes" required> <span>${esc(consent)}</span></label>`
  + `<button class="mt-btn pri" type="submit">${esc(c.t.form.send)}`
  + `</button><p class="mf-notice" role="status" aria-live="polite"></p>`;

function preview(c: MarketingBlockCtx): string {
  return `<form class="mt-form" method="dialog" data-mt-preview="">`
    + fields(c, "off", "optional") + tail(c, WORDS[c.lang].consent)
    + `</form>`;
}

/** The enquiry form of a contact block: real, or a marked preview. */
export function marketingContactForm(c: MarketingBlockCtx): string {
  const given = c.site?.form;
  if (!given) {
    if (c.preview) return preview(c);
    throw new Error("the contact form has nowhere to send an enquiry: "
      + "give site.form (a site-forms FormSpec with its post address), "
      + "or render a preview with preview: true");
  }
  const spec = FormSpec.parse(given);
  if (!spec.languages.includes(c.lang)) {
    throw new Error(`the contact form does not speak ${c.lang}`);
  }
  return `<form class="mt-form" method="post" action="${esc(spec.action)}"`
    + ` data-form="${spec.id}" data-card="${
      esc(notice("card", c.lang))}">` + fields(c, spec.phone, spec.message)
    + extras(c, spec.id) + tail(c, consentLine(spec, c.lang)) + `</form>`;
}
