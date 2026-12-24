# Playbook: from the website to a WhatsApp conversation

Verified: 2026-12-16. Read when a site sends enquiries to WhatsApp as
well as, or instead of, a form. This covers the website side: the
button, the opt-in on the form, what you may promise, and the fields a
CRM needs. Wiring the WhatsApp Business Platform itself (templates,
webhooks, sender numbers) belongs to the crm-email-specialist; do not
build it without their request. We sell no WhatsApp campaigns: this is
for enquiries and their replies. Basic link syntax is in [forms, CRM and
WhatsApp](forms-crm-whatsapp.md).

## Two different things

- **The person starts the chat.** A click on a `wa.me` link opens
  WhatsApp with a pre-filled message. The person chooses to send it.
  Nothing is sent from the business until they do. [S17706]
- **The business starts the chat.** A form collects a phone number and
  the team writes first. This needs the person's opt-in, and on the
  Business Platform it needs a template message unless the person has
  messaged in the last 24 hours. [S46120][S46121]
- Pick one story per call to action and say it in the button text:
  "Chat on WhatsApp" opens a chat; "Send my details" submits a form.
  A button that does the second under the label of the first is a
  consent fault and a trust fault. [judgment]

## What the platform rules mean for the page

- WhatsApp's business policy allows contacting people only if they gave
  their number and opted in to later messages or calls. The business
  chooses and records the opt-in method and answers for its legality;
  the policy leaves that to applicable law. [S46121]
- Its best practices: say what messages will come, ask a separate
  opt-in per message category and for calls, explain how to opt out,
  and honour it. [S46121]
- A user message or call opens a 24-hour customer service window,
  reset by each new message. Inside it the business may send free-form
  replies; outside it only pre-approved templates. [S46120]
- Page consequences:
  1. A phone field on a form is not an opt-in for WhatsApp. Add a
     separate, unticked checkbox: "I agree to be contacted on WhatsApp
     about this enquiry" (Arabic written by the Arabic writer). [S46121]
  2. Say what will be sent and how to stop it, next to the checkbox.
  3. Store the opt-in with the lead: yes or no, the exact wording
     shown, its language, the page URL, the time. [judgment]
  4. Offer WhatsApp as a channel choice (call, WhatsApp, email) rather
     than assuming it. [judgment]
  5. A first reply that waits past the window needs a template; set the
     promise on the thank-you page to what the team can keep ("we reply
     within working hours"), not "instantly". [S46120] [judgment]
- The UAE data-protection law (PDPL) applies on top of
  the platform policy; the client decides with counsel. The pack's
  [UAE file](../uae.md) lists the PDPL basics. Guidance for marketers,
  not legal advice; confirm with the regulator or counsel before acting.

## Button build

1. Number in full international form, no plus, spaces or dashes;
   message text URL-encoded. [S17706]
2. The message carries a short reference to the page and language
   (for example `Ref: PRICING-AR`), in the language of the page. The
   person can edit it, so it is a hint. [judgment]
3. The button is a real link (`<a href>`), reachable by keyboard, with
   an accessible name in the page language. On desktop it opens
   WhatsApp Web or the app; check the link; the client tries both.
4. Count a click as an event named `whatsapp_click`, not as a lead.
   A lead exists when the first message arrives; your counts will
   differ, so report both and do not force them to match. [judgment]
5. Floating chat buttons: not over the consent banner, the cookie
   choice or a form's submit; on Arabic pages they sit on the reading
   side opposite the content edge, checked at 320 px. [judgment]
6. A phone number printed as text is wrapped for direction and set as a
   `tel:` link; see [bilingual RTL pages](bilingual-rtl-pages.md).

## Form to CRM fields

Send these with every enquiry, whatever the CRM:

- name, phone (stored as international form), email if asked;
- the enquiry text and the choice of channel;
- WhatsApp opt-in: yes or no, wording version, time;
- page language, page URL, and campaign tags captured on landing and
  kept in a first-party cookie or hidden fields (see [tracking](
  tracking-implementation.md));
- a lead id made on the server; a repeat submit with the same id is
  ignored, so a double tap or a retry does not make two leads.
  [judgment]
- Duplicate people: match on the phone in international form, not on
  the name. The CRM merges; the website never deletes. [judgment]

## Failure behaviour

- If the CRM call fails, keep the lead in a queue, tell the person it
  was received, and alert the owner of the form; never show a success
  that was not saved. [judgment]
- If WhatsApp is not installed, the link opens a web page; keep the
  phone number and an email visible beside the button. [judgment]
- After launch, send one test enquiry in each language and follow it to
  the CRM record and the first reply; put the trace in the `qa-report`.

## Done when

The button label matches what happens; the opt-in is separate and
stored; one test lead per language reached the CRM once with its
fields; the click and the lead are separate events; a failed CRM call
loses nothing.
