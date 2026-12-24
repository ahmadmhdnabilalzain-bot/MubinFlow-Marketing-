# Playbook: gateways, pay later, WhatsApp, booking, CRM, pixels, CMS

Verified: 2026-12-14 (Telr, Tabby, Tamara and WhatsApp Cloud API pages
read again; S18912 to S18916).

Part two of [integrations](integrations.md); its rules apply to every
line here. Map: gateways and pay later from their headings; WhatsApp,
booking, CRM, lists and pixels from theirs; maps, search and others
from "Maps, chat, reviews, search" and "More integrations".
Each entry: what the visitor gets, what the client gives
through the secure form, what only the client does, how to test.

## Payment gateway: the client's own UAE provider

Scope (4rj): our own billing is Stripe only. A client's shop may use the
client's own UAE payment provider; the provider is the client's account
and the client's fees. Telr is the worked example below.

- **What**: a hosted payment page and API, with Tabby built in. Telr
  states it is licensed and regulated by the Central Bank of the UAE;
  quote that only as Telr's own statement. [S226]
- **Client gives**: the store ID and an auth key from the dashboard,
  nothing else. [judgment]
- **Client only**: the application: account, business profile,
  documents, website review, then activation. Telr's six steps: create
  an account, complete the business profile, upload documents, submit
  the website, integrate (allowed while review runs), activate.
  A sole proprietorship needs a trade licence, the owner's passport
  and visa copy, a share certificate, service agent contract or MOA,
  and three months of bank statements or a bank letter with IBAN,
  account name, bank, branch and SWIFT; partnerships and
  corporations need all pages of the licence, every partner's
  passport and visa, the MOA with amendments and the same bank
  proof. Read 2026-12-14. [S226][S227][S18912]
- **Site must show** (Telr's website checklist, read 2026-12-14):
  content matching the licensed activity at the URL in the
  application; no prohibited goods; item descriptions, prices and
  the transaction currency; accepted card logos on the home page;
  an About page; terms that name the UAE as country of domicile
  with local governing law, the payment methods and currencies,
  no trade with OFAC-sanctioned countries, no users under 18 and
  cardholder duties; refund and cancellation policies (or a clear
  statement that there are none); and a contact block with company
  name, email, phone, PO box, office address and country UAE.
  [S18913]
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
  checklist. Read 2026-12-14: one environment serves test and live,
  told apart by the key (`pk_test`/`sk_test` against live keys);
  live keys come after Tabby's QA of a custom integration; the API
  needs TLS 1.2 or higher; webhook calls come from a published list
  of eight IP addresses to allow; "close" cancels from your side and
  releases no funds, while "capture" takes payment; dispute
  webhooks work for live payments only. [S228][S18914]
- **Tamara**: eligibility check, checkout session, order detail,
  capture, refund, with notifications. Client gives an API token and a
  notification token. Sandbox exists in its docs. [S229] Read
  2026-12-14: an approved order is not yet paid in your system;
  you authorise it (status "Authorised"), and only authorised
  orders can be cancelled or reduced. Register the notification
  webhook once in the Partner Portal (Settings, General Settings,
  Webhooks): type Order, chosen events, an HTTPS URL of at most 255
  characters, optional headers. [S18915]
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
- **Cloud API** (confirmations, reminders): needs a Meta app,
  a business account and a phone number; Meta gives a test number and
  a limited recipient list [S230]. Read 2026-12-14: create the app
  with the "Connect with customers through WhatsApp" use case, link
  or create a messaging account, then generate a temporary access
  token on the API Setup page to send a first test message; a
  production token is a separate step this page does not cover.
  [S18916] Client gives the account and phone
  number IDs, a system-user token and the app secret. Client only:
  business verification, number, display name approval, paying Meta.
  Consented contacts only, approved templates only. We sell no
  WhatsApp campaigns: confirmations and reminders only; the client's own people
  reply.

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

## More integrations, one rule set each

Each: what the client owns, where the key lives, the test, the trap.
All [judgment]; keys follow rule 2 of [integrations](integrations.md).

- **Marketing automation**: we sell no email or WhatsApp campaigns; we
  set up no flow. The client's own account owns the lists; advise that a
  flow starts only from a consented event; every email has an
  unsubscribe path. Test: a send to a staff address. Trap: a flow
  firing for contacts who never opted in.
- **Maps and geocoding**: client owns the provider account and its
  billing cap. Look up an address only after a tap or consent. UAE
  addresses use emirate and area names and often have no street
  number or PO box: do not require them. Test: Arabic and English
  addresses. Trap: an uncapped key.
- **Site search**: use the platform's search under a set page count;
  hosted search above it, paid by the client. Test Arabic spelling
  variants (see [headless CMS](../library/f4/headless-cms-modelling.md)).
  Trap: a search that finds no Arabic page.
- **Document signing**: link out to the client's signing provider;
  never store a signature image or the signed file ourselves. Test:
  one signed sample. Trap: copying a signed PDF to an open folder.
- **File storage**: private bucket and short-lived signed links (see
  [file upload](../library/f4/file-upload.md)). Client owns the
  bucket. Trap: a public bucket for personal documents.
- **Inventory and ERP**: one source of truth and a named sync
  direction; hold stock while an order is pending so it is not oversold;
  receive changes through a webhook with a queue (see
  [APIs and webhooks](../library/f4/api-and-webhooks.md)). Test: the
  last unit bought twice at once. Trap: two systems both editing stock.
- **Social feeds**: a static snapshot refreshed by the build, or an
  embed that loads only after consent; never a live provider script
  before consent. Trap: a feed that breaks the page when the provider
  is slow.

## Content systems

Sanity is the first choice for a new award-style site (structured
content, live preview, English and Arabic fields with `dir` on each
document); headless WordPress only when the client already has
WordPress, and the client installs the plugin on their own site (the
plugin is GPL, so we do not bundle it). The client pays the plan and
invites editors; publishing triggers a rebuild by webhook. [judgment]

## Choosing

- Telr: fits a UAE-licensed merchant who can pass its document and
  website review; the client's paperwork sets the date. [judgment]
  Misfit: a site whose terms, refund policy or contact block are not
  yet written (the review checks them).
- Tabby or Tamara: fits a basket where instalments lift conversion;
  keep a card path open. Misfit: building a custom integration for a
  tiny shop when a platform plugin exists (the vendor lists Shopify,
  WooCommerce and Magento plugins).
- WhatsApp Cloud API: fits confirmations and reminders to consented
  contacts. Misfit: a shop that only needs a chat link (click to
  chat is enough).
- Choose by who owns the paperwork and the clock: a gateway the
  client cannot activate before launch is the wrong first gateway.
  [judgment]

## Order of work [judgment]

Shopify; gateway; pay later; consent-aware tags; booking, maps, chat;
CMS; search and reviews.

## Failure modes

- A key pasted in chat. Catch: refuse and send the secure form.
- Every pixel firing before consent. Catch: denied-consent test.
- One gateway chosen with no live fallback. Catch: a second route in
  [no dead ends](no-dead-ends.md).
