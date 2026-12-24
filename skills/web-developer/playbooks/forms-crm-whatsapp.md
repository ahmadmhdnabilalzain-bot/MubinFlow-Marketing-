# Playbook: forms to CRM and WhatsApp

Verified: 2026-12-14

**Trigger**: a page has a form or a WhatsApp button, or leads arrive
without source data.
**Inputs**: `landing-page-spec` (fields, thank-you state),
`measurement-plan` (UTM rules, events), CRM name and access from the
crm-email-specialist, the client's WhatsApp number.
**Output**: working form and button, test log, field map, spam
controls. Goes into the `landing-page-build` and `qa-report`.

## Steps

1. **Fix the field list.** Ask for the least data that lets the client
   qualify and call back: name, mobile, one qualifier (service,
   emirate, company size). Each extra field costs completions.
   [judgment] Done when every field has a reason in the field map.
2. **Use the right controls.** `type="tel"` for the phone, valid
   `autocomplete` tokens, visible labels; `inputmode` only hints the
   keyboard. [S52][S53][S54]
3. **Validate phones for the UAE.** Accept `05x xxx xxxx`,
   `+971 5x xxx xxxx` and `00971...`; strip spaces and dashes; store
   E.164 (`+9715xxxxxxxx`). See [UAE specifics](../uae.md). Done
   when all three typed forms give one stored value.
4. **Add hidden fields**: `utm_source`, `utm_medium`, `utm_campaign`,
   `utm_content`, `utm_term`, `gclid`, `fbclid`, `landing_url`,
   `language`, `page_variant`, `consent_marketing`, `event_id`. Fill
   them from first-party storage written on the first page view; see
   [tracking](tracking-implementation.md). Done when a test
   submission from a tagged URL shows every value in the CRM record.
5. **Send to the CRM** from the server, not the browser, so keys stay
   private. See "CRM routes". Done when a test lead appears in the CRM
   with the owner assigned and a source value.
6. **Notify by WhatsApp or email** to the person who answers leads.
   Never put the full submission in an unprotected group chat.
   Keep medical details out. [judgment] Done when the notification
   arrives within one minute.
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
9. **Failure path.** If the CRM call fails, store the submission in a
   queue and retry; alert the client's named address after three failures (our
   own site:
   the operations-manager).
   Done when a forced CRM failure still stores the lead.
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
- Prefer a form when the client needs qualification or a CRM record;
  prefer WhatsApp for emergency or service trades, where people expect
  chat (Daleel Home Care).
- Business API integrations (CRM to WhatsApp) belong to the
  crm-email-specialist; do not wire them without their request.

## CRM routes

- HubSpot: forms submission API or embed; hidden fields and
  submission metadata can be set by script. [S34]
- Zoho CRM: Insert Records API for Leads; up to 100 per call;
  `Last_Name` is required. [S35]
- Bitrix24: inbound webhook, server side; it runs with the creator's
  permissions. [S97]
- Other or none: email plus a spreadsheet queue, as a last resort.

- HubSpot's embedded form exposes global form events; `setFieldValue`
  fills a hidden field and `setExtraSubmissionMetadata` adds metadata.
  [S34] The submit endpoint and UTM handling pages could not be
  opened; check the live docs before building. [unverified]
- Zoho Insert Records: `POST /crm/{version}/Leads`; duplicate checks
  are available; the `trigger` key controls workflows (do not trigger
  email automations you have not agreed with the crm-email-specialist).
  [S35]
- A Bitrix24 webhook URL contains a secret: keep it on the server,
  prefer POST. [S97]
- Without a CRM (Sahaab Skin Clinic today): send to a shared mailbox
  and a Google Sheet through the server, tell the account-manager that
  the missing CRM is a risk, and keep the field map ready for the
  future import.

## Server handler outline

```js
// Node 22 / Express-style handler outline; not run against a server.
async function onSubmit(req, res) {
  const f = clean(req.body);              // trim, length limits
  if (f.website) return res.sendStatus(204); // honeypot filled
  if (!(await verifyToken(f.token))) return res.sendStatus(400);
  f.phone = toE164(f.phone, "AE");
  await Promise.all([crm.createLead(f), notifyTeam(f)]);
  res.json({ ok: true, event_id: f.event_id });
}
```

Syntax checked with Node; the helper functions are yours to write.

## Choosing

- **Form to CRM from the server**: the client qualifies and calls back,
  or needs a record and source data. Does not fit an emergency trade
  where people expect to chat; WhatsApp first there.
- **WhatsApp click-to-chat only**: emergency or service trades, or a
  client with no CRM. Wrong when you must prove which ad produced the
  lead: the site cannot trace a chat to a click ID.
- **Embedded vendor form (HubSpot)**: the CRM team owns the form. Its
  updated-editor forms emit `hs-form-event:on-submission:success` and
  `:failed` on `window`, so fire the conversion from the success event,
  once. Define the `on-ready` listener before the embed code runs, or
  the event can be missed. [S12322] Legacy forms use another set of
  events: check which editor the form came from.
- **Own form plus server handler**: full control of fields, spam and
  Arabic; costs a handler to maintain. Near alternative, the embed:
  faster to ship, harder to style and to keep light.
- Decide by who answers the lead and in which app, then by who must
  own the form after hand-off. [judgment]

## Failure modes

- UTMs lost between landing and submission because a redirect or
  cache stripped them: test from an ad-style URL.
- Duplicate leads from double taps: disable the button after submit and
  deduplicate on phone number within an hour.
- Arabic names broken by a Latin-only regex or a database collation
  that is not UTF-8 (`utf8mb4`).
- Consent box pre-ticked: not valid consent; leave it empty.
- Lead notification goes to one person on leave: set a second
  recipient.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
