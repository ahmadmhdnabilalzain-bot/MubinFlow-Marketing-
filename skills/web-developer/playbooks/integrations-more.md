# Playbook: gateways, pay later, WhatsApp, booking, CRM, pixels, CMS

Verified: 2026-12-11

Part two of [integrations](integrations.md); its rules apply to every
line here. Each entry: what the visitor gets, what the client gives
through the secure form, what only the client does, how to test.

## Payment gateway: Telr first

- **What**: a hosted payment page and API, with Tabby built in. Telr
  states it is licensed and regulated by the Central Bank of the UAE;
  quote that only as Telr's own statement. [S226]
- **Client gives**: the store ID and an auth key from the dashboard,
  nothing else. [judgment]
- **Client only**: the application: account, business profile,
  documents, website review, then activation. A sole business needs a
  trade licence, the owner's passport and visa copies, and bank
  statements or a bank letter. [S226][S227]
- **Site must show** prices, contact details and policies before
  Telr's review. [unverified: the exact checklist]
- **Test**: the dashboard's test mode and test cards; live after
  activation. Fees are read from Telr's pricing page at quote time and
  stay between the client and Telr.
- Other gateways (Network International, Checkout.com, PayTabs, Stripe)
  only on a client's request; the existing Stripe connector covers a
  hosted checkout.

## Pay later: Tabby and Tamara

- **Tabby**: create a checkout session by API, then check status,
  capture and refund; use webhooks and verify the payment status on
  the server before capture. Client gives public key, secret key and
  merchant code. Tabby publishes test credentials and a testing
  checklist. [S228]
- **Tamara**: eligibility check, checkout session, order detail,
  capture, refund, with notifications. Client gives an API token and a
  notification token. Sandbox exists in its docs. [S229]
- **Both**: the merchant application and approval are the client's;
  merchant requirements and fees were not on the pages read.
  [unverified]
- **Placement**: show the instalment on the product page, cart and
  checkout, keep a card path always open (the provider decides
  eligibility per shopper), load each widget after first interaction.
  [judgment]

## WhatsApp

- **Click to chat**: `https://wa.me/<number>?text=<encoded>`; the
  number in full international format with no plus, zeros or dashes.
  [S231] Track the click as an event, not a lead. [judgment]
- **Cloud API** (confirmations, reminders, replies): needs a Meta app,
  a business account and a phone number; Meta gives a test number and
  a limited recipient list. [S230] Client gives the account and phone
  number IDs, a system-user token and the app secret. Client only:
  business verification, number, display name approval, paying Meta.
  Consented contacts only, approved templates only, marketing only
  09:00 to 18:00 Gulf time (our rule).

## Booking

Calendly or Cal.com by embed (a link, no key); Cal.com's API for a
booking form in our own design; SimplyBook.me when the client needs
services and staff. The client owns the account and event types;
we embed, style around it and track the booking event. Test with a
private event type. [judgment]

## CRM

HubSpot or Zoho receive each lead server side, by upsert on email,
with hidden source fields (see [forms, CRM, WhatsApp](forms-crm-whatsapp.md)).
Client gives a private-app token with write scope on contacts only
(deals if used). A forced CRM failure must keep the submission.

## Email lists

Mailchimp, Klaviyo or Brevo by the form's server handler; the client
creates the list and the consent wording; double opt-in where the
client's rules need it. Test one signup end to end.

## Analytics and pixels

GA4 and one Tag Manager container; Meta, TikTok, Snap and LinkedIn
tags fire only after marketing consent; browser and server events
share one `event_id` to dedupe. Client gives IDs (public) and server
tokens through the form, and adds us to the ad accounts. Prove each
event once in preview and debug (see
[tracking](tracking-implementation.md) and
[consent](../frameworks/consent-and-data-layer.md)).

## Maps, chat, reviews, search

- Maps: a static map image first; the live map after a tap or consent,
  with the provider's billing set by the client.
- Chat: WhatsApp click to chat first; a chat widget is a heavy script,
  loaded after first interaction.
- Reviews and search: only on request; the client pays the provider.

## Content systems

Sanity is the first choice for a new award-style site (structured
content, live preview, English and Arabic fields with `dir` on each
document); headless WordPress only when the client already has
WordPress, and the client installs the plugin on their own site (the
plugin is GPL, so we do not bundle it). The client pays the plan and
invites editors; publishing triggers a rebuild by webhook. [judgment]

## Order of work [judgment]

Shopify; gateway; pay later; consent-aware tags; booking, maps, chat;
CMS; search and reviews.

## Failure modes

- A key pasted in chat. Catch: refuse and send the secure form.
- Every pixel firing before consent. Catch: denied-consent test.
- One gateway chosen with no live fallback. Catch: a second route in
  [no dead ends](no-dead-ends.md).
