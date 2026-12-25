# Playbook: forms and WhatsApp

Verified: 2026-12-14

**Trigger**: a page has a form or a WhatsApp button, or leads arrive
without source data.
**Inputs**: page brief (fields, thank-you state),
`measurement-plan` (UTM rules, events), where the client wants
enquiries (intake), the client's WhatsApp number if they named one.
**Output**: working form and button, test log, field list, spam
controls. Goes into the `website-build` and `qa-report`.

## Steps

We connect no CRM and no other system. Each enquiry is e-mailed to
the address the client named at intake, else to their account's
e-mail. Say nothing to a client that promises more.

1. **Fix the field list.** The form sends name, e-mail, phone,
   message and the consent tick; nothing else reaches the client, so
   ask for nothing else. Done when every field shown is one of these.
2. **Use the right controls.** `type="tel"` for the phone, valid
   `autocomplete` tokens, visible labels; `inputmode` only hints the
   keyboard. [S52][S53][S54]
3. **Validate phones for the UAE.** Accept `05x xxx xxxx`,
   `+971 5x xxx xxxx` and `00971...`; strip spaces and dashes; store
   E.164 (`+9715xxxxxxxx`). See [UAE specifics](../uae.md). Done
   when all three typed forms give one stored value.
4. **Add no hidden fields.** Source data is not carried with an
   enquiry; count sources with the page's own events, see
   [tracking](tracking-implementation.md). Done when the form holds no
   hidden tracking field.
5. **Post to the site's own form address.** Delivery binds it to our
   form receiver; no key sits in the page. Done when a test enquiry
   arrives at the named address.
6. **Say who answers.** The mail goes to one address; name the person
   who reads it in the hand-over note. Never put the full submission
   in a group chat. Keep medical details out. [judgment]
7. **Spam controls** per [form spam](../frameworks/form-spam-controls.md).
   Done when a scripted junk POST is rejected.
8. **Thank-you state.** Show a clear confirmation, the expected response
   time, and a WhatsApp or call option; set the focus to the message
   for screen readers. Fire the conversion here once. [judgment]
   Status text sits in a polite live region (`role="status"`) or takes
   focus; on failure the message names the retry. [S45400] Beside the
   submit button put a one-line privacy notice with a link, worded by
   the compliance pack. Done when success and failure show in the
   accessibility tree (no screen reader is run).
9. **Failure path.** The receiver says "sent" only once the enquiry
   is stored, and retries the mail itself. Done when a refused post
   shows the failure message and keeps what was typed.
10. **Test** with mobile, desktop, Arabic and English, consent
    denied, and a deliberate duplicate. Record in the QA report.

## WhatsApp button

- A click-to-chat link has the form `https://wa.me/<number>` with the
  number in full international format and no zeros, brackets, dashes
  or plus sign; `?text=` carries a URL-encoded first message;
  `wa.me/?text=` alone lets the person pick the contact. Read
  2026-12-14. [S74][S17706]
- Example: `https://wa.me/971500000000?text=Hello%20Sahaab` (fictional
  number; checked that the format matches the WhatsApp help page).
- Put campaign context into the pre-filled text in a short code, e.g.
  `Ref: LP-LASER-AR`, so the team sees the source when the message
  arrives; people may edit or delete it, so treat it as a hint.
  [judgment]
- Track the click as an event, not a lead; a lead exists when the first
  message arrives. WhatsApp itself cannot be traced to a click ID by
  the website. [judgment]
- Prefer a form when the client needs a written enquiry; prefer
  WhatsApp for emergency or service trades, where people expect
  chat (Daleel Home Care).
- We wire no WhatsApp Business API.
- A number the client named at intake is the button on every page.

## Choosing

- **Form**: the client wants a written enquiry with a way to answer.
- **WhatsApp click-to-chat**: emergency or service trades. Wrong when
  you must prove which ad produced the lead: the site cannot trace a
  chat to a click ID.
- **The client's own CRM**: they enter enquiries from the e-mail
  themselves; we connect none and embed no CRM form. A vendor form
  already on their old site is theirs and fires its own events
  (HubSpot's, for one [S12322]); our form replaces none of its links.

## Failure modes

- A promise of a CRM hand-over in a form, chat or note: remove it.
- Duplicate enquiries from double taps: disable the button after
  submit.
- Arabic names broken by a Latin-only pattern on the name field.
- Consent box pre-ticked: not valid consent; leave it empty.
- The one address is read by a person on leave: the client names a
  shared mailbox.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
