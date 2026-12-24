# IG1: integrations clients ask for (part 2 of 2)

Part 1 is `ig1.md` (how to read each entry, rules, Shopify, UAE
gateways, wallets, pay later, WhatsApp). Read 2026-12-11. Same
markers: `[S#]` source, `[judgment]`, `[unverified]` (not shown on the
page from outside). Provider fees belong to the client's own account.

---

## 6. Booking

### 6.1 Calendly

- **Does**: a booking page or inline embed; reminders; calendar sync.
- **Setup**: embed script or link. Seats are needed only for people
  who host meetings; invitees need no account [S35].
- **Client gives**: the booking link (no key) for an embed; an access
  token only if we read bookings. **Scope**: read events.
- **Agent can**: embed, style around it, track the booking event.
  **Client only**: the account, calendar link, event types.
- **Fees** [S35]: Standard $10 a seat a month and Teams $16 a seat
  (monthly figures on the page); a free plan exists. Enterprise starts
  at about $15k a year.
- **Modes**: no test mode; test with a private event type.
- **Our cost**: S.

### 6.2 Cal.com

- **Does**: scheduling with an open-source option; embeds; API.
- **Setup**: embed or link; or API v2 with a key for custom booking
  forms in our own design.
- **Client gives**: link, or an API key (form). **Scope**: bookings
  and event types for that account.
- **Fees** [S36]: free forever for individuals; Teams $12 and
  Organizations $28 per user a month on the page.
- **Licence**: core is open source; which licence applies to the
  client library was not read. [unverified] Use it by HTTP and embed;
  it does not become our dependency. [judgment]
- **Our cost**: S (embed), M (custom UI on the API).

### 6.3 SimplyBook.me

- **Does**: service and staff booking with deposits, packages,
  memberships and a plugin ecosystem; Facebook and Instagram booking
  [S37].
- **Setup**: widget embed or custom site integration; API exists.
  [unverified detail]
- **Fees** [S37]: free plan and plans from about $13.9 to $59.9 a
  month on the page.
- **Fit**: salons, clinics and studios that need services, staff and
  deposits. [judgment]
- **Payments inside booking**: needs the client's gateway (Stripe,
  Telr or others) set in their SimplyBook account. Client only.
- **Our cost**: S.

---

## 7. CRM

We already have `connect-crm` for HubSpot and Zoho writes [S1].

### 7.1 HubSpot

- **Does**: lead capture into contacts and deals with source data.
- **Setup**: forms API or embedded form; server-side upsert of
  contacts by email; private-app token [S1, S38].
- **Client gives**: private-app token (form). **Scope**: `crm.objects.
  contacts.write` and `.read`, and `crm.objects.deals.write` if deals
  are made; nothing on companies or tickets unless asked. [judgment]
- **Agent can**: field map, hidden UTM fields, server handler, test
  lead. **Client only**: creating the private app (or inviting us as a
  super admin), owner assignment rules, consent wording.
- **Fees**: the pricing page could not be read from outside
  (no figures extracted). [unverified] A free CRM tier exists on the
  provider's site. [judgment]
- **Modes**: a developer test account or a sandbox; no card data.
- **Our cost**: S (exists).

### 7.2 Zoho CRM

- **Does**: same, with leads and a duplicate check.
- **Setup**: OAuth with a data-centre host; `POST /Leads/upsert`
  with `duplicate_check_fields` and `trigger: []` so no workflow runs
  from our write [S1]. Zoho's page lists AED in its price currencies
  and a free edition for 3 users [S39].
- **Client gives**: OAuth client, refresh token, data centre (form).
  **Scope**: `ZohoCRM.modules.leads.CREATE` and `.READ`. [judgment]
- **Fees**: by edition per user a month, priced in AED on the page
  [S39]; amounts not extracted. [unverified]
- **Our cost**: S (exists).

### 7.3 Salesforce

- **Does**: lead capture into Lead objects; Web-to-Lead form; API.
- **Setup**: Web-to-Lead (HTML post, simplest) or a connected app with
  OAuth and the REST API; each org has its own domain. [judgment]
- **Client gives**: a connected-app client ID and secret or an
  integration user token (form). **Scope**: create and read Lead only.
- **Fees**: the small-business page shows plans per user a month in
  USD [S40]; figures not extracted. [unverified]
- **Fit**: larger clients with a Salesforce admin. A Salesforce
  admin does the connected-app part. **Client only**: that setup.
- **Not built yet.** **Our cost**: M.

---

## 8. Email lists

We already have `connect-email` (Mailgun) and a Klaviyo read in
`connect-crm`.

- **Mailchimp**: signup form into a list, tags; embed or API key; from $20 a
  month [S41]
- **Klaviyo**: signup, events, flows, shop data; public key (client side),
  private key (server); Free; email from $20 a month; free tier 250 active
  profiles and 500 emails [S42]
- **Brevo**: signup, email, SMS, WhatsApp; API key; Starter $9, Standard $18,
  Professional $499 a month [S43]

- **Client gives**: API key (form) and the list ID. **Scope**: lists
  and subscribers write; for Klaviyo, a private key with profiles
  write and lists read; the public company ID only for the client-side
  snippet.
- **Agent can**: signup form with double opt-in, field map, test
  signup. We plan, write and send no email or WhatsApp campaign or
  flow (owner). **Client only**: the account, sender domain DNS
  records (SPF, DKIM) and everything sent to the list.
- **Rule**: only add people who ticked an unticked box. No bought
  lists. Matches `connect-email` rules. [judgment]
- **Test**: test list; Klaviyo has no sandbox account on the page read
  [unverified], so use a throwaway list.
- **Our cost**: S each.

---

## 9. Analytics and pixels, with consent

### 9.1 What goes on a site

- **Google Analytics 4**: traffic and events; create a property, add a data
  stream, install the tag [S44]
- **Google Tag Manager**: one container for all tags; install one snippet;
  manage tags in the container; client-side or server-side tagging [S45]
- **Meta Pixel and Conversions API**: ad measurement; browser pixel plus
  server events linked to a dataset ID [S46]
- **TikTok pixel and Events API**: ad measurement; pixel plus server events
  [S47]
- **Snap pixel and Conversions API (v2)**: ad measurement; pixel plus server
  events [S48]
- **LinkedIn Insight Tag and Conversions API**: B2B measurement; tag plus API;
  docs page not reached [unverified]

- **Client gives**: IDs, not secrets, for the browser tags (GA4
  measurement ID `G-...`, GTM container ID, Meta pixel ID, TikTok
  pixel ID, Snap pixel ID, LinkedIn partner ID). Access tokens for
  server events go through the form: Meta system-user token, TikTok
  access token, Snap token. **Scope**: events write for that dataset.
- **Agent can**: install the container, define events, test with each
  platform's debug tool. **Client only**: adding us to the ad
  accounts, approving domain verification and ad-account access.
- **Fees**: the tags are free; server-side tagging hosting costs money
  (our hosting line) when used. [judgment]

### 9.2 Consent

- Google's tag platform asks the site to set a default consent state
  before consent and update it from the visitor's choices [S49]; the
  four signals are `ad_storage`, `analytics_storage`,
  `ad_user_data` and `ad_personalization`. [judgment on the exact
  list; the page read shows default and update only]
- Rule for our sites: banner first; all marketing tags wait; GA4 runs
  in consent mode with denied defaults for ads; Meta, TikTok, Snap and
  LinkedIn fire only after the visitor accepts marketing.
- Do not state that a setup is compliant with a law. Say what it does.
- **Deduplication**: send the same `event_id` from browser and server
  so each platform counts one conversion. [judgment, from the Meta and
  TikTok event docs' purpose]
- **Test**: GTM preview, GA4 DebugView, each pixel's test events page.
- **Our cost**: M for the full set; S for GA4 plus one pixel.

---

## 10. Maps

- **Does**: an embedded map, store finder, directions.
- **Options**: a plain link to Google Maps (free); the Maps JavaScript
  API in a styled map; an open-source map (MapLibre) with free tiles
  from another provider. [judgment]
- **Google fees** [S50]: billed by SKU per 1,000 calls, with a free
  monthly allowance per SKU (the page shows $0 for the first 10,000
  calls on its example); above that around $2 to $3 per 1,000 on the
  example. Needs a billing account and a key restricted to the
  client's domain.
- **Client gives**: a Maps API key with an HTTP-referrer restriction
  (the key is public by design; restricting it is the control) and
  the billing account. **Client only**: the Google Cloud billing
  account.
- **Our cost**: S (link or embed), M (styled store finder).

---

## 11. Live chat

- **Tidio**: chat widget, AI agent (Lyro); paid plans from about $24 a month
  [S51]
- **Crisp**: chat, inbox, knowledge base; pricing page read; figures not
  extracted [S52] [unverified]
- **Intercom**: chat, help desk, AI agent; pricing page read; figures not
  extracted [S53] [unverified]
- **WhatsApp button**: a chat link (section 5); free

- **Setup**: one script tag with a site ID (public). Arabic and
  right-to-left support must be tested in each widget; not confirmed
  from the pages. [unverified]
- **Client gives**: the site ID; for inbox integration, an API token.
- **Cost warning**: chat widgets are heavy third-party scripts; load
  after first interaction and test LCP. [judgment]
- **Our cost**: S.

---

## 12. Content systems

Why: so the client edits text and pictures without us. [judgment]

- **WordPress headless (WPGraphQL)**: WordPress site with a GraphQL plugin;
  our front end reads it; WPGraphQL is free [S54]; GPL-3 (not on our allow-
  list; the client installs it on their own site; we do not bundle it)
- **Sanity**: hosted content studio and API; free plan; Growth $15 a seat a
  month [S55]; client library licence not read [unverified]
- **Contentful**: hosted CMS; pricing page rate-limited (HTTP 429), not read
  [unverified]
- **Strapi**: self-hosted or Strapi Cloud CMS; Cloud plans on its page [S56];
  extras billed by API requests and bandwidth; open-source core; licence not
  read [unverified]

- **Client gives**: for a read-only site, a read token or public API
  key; for edits by agents, a write token (form). **Scope**: read on
  published content for the site; write only to a named dataset.
- **Agent can**: model the content types from the brief, build the
  studio, connect, seed with the client's text. **Client only**:
  paying for the plan, inviting their editors.
- **Preview and publish**: a draft preview URL and a webhook that
  rebuilds the page on publish. [judgment]
- **Arabic**: fields for English and Arabic, with `dir` and language
  on each document. [judgment]
- **Recommendation**: Sanity for new award-style sites (structured
  content, live preview); WordPress headless only when the client
  already has WordPress. [judgment]
- **Our cost**: M.

---

## 13. Search

- **Algolia**: 10K search requests a month and 100K records included, then per
  1K [S57]; hosted; fast; Arabic needs tests
- **Meilisearch**: Cloud from $20 a month, 14-day trial; self-hosting free
  [S58]; open source
- **Shopify search**: Storefront API `search` and predictive search, no extra
  fee; for Shopify stores [S3]

- **Client gives**: for hosted search, an admin key to us only through
  the form and a search-only key for the browser. **Scope**: search
  key in the browser; write key on the server only.
- **Agent can**: index content, build the search UI, synonyms.
  **Client only**: paying for the plan.
- **Arabic**: normalise diacritics and alef variants; test with real
  queries. [judgment]
- **Our cost**: M. Small sites may need only a client-side index (no
  vendor). [judgment]

---

## 14. Reviews

- **Trustpilot**: review collection and widgets; plans from $319 a month,
  12-month contract [S59]
- **Yotpo**: reviews and UGC; reviews free up to 50 orders a month, paid from
  $15 a month [S60]
- **Judge.me**: reviews for Shopify; page blocked (HTTP 403)
  [unverified]
- **Google reviews**: embed from the client's profile; via Places API (see
  `connect-google`)

- **Client gives**: for widgets, a business unit or shop ID; for API
  reads, an API key (form). **Scope**: read reviews.
- **Rule**: show real reviews only; never write or edit them; link the
  source. Google Places terms limit what can be stored (see the
  connector). [judgment]
- **Our cost**: S.

---

## 15. Multilingual and right-to-left

- **Plan**: one source of truth per language; `lang` and `dir` on the
  `html` element; logical CSS (`margin-inline-start`) not left and
  right; mirrored icons only where direction matters. [judgment]
- **Type**: Arabic needs its own font pair and larger line height;
  numerals as the client chooses.
- **URLs**: `/en/` and `/ar/` with `hreflang`, one canonical each.
- **Shopify**: add Arabic in Markets; a headless site controls `dir`
  itself (section 1.5).
- **Gateways and chat widgets**: test the hosted pages in Arabic; a
  gateway may work in English and fail the 3-D Secure frame in Arabic
  layout (existing playbook note).
- **3D and motion**: mirror scroll direction and text reveals for
  right-to-left; test split-text animation on Arabic, which must not
  be split by letter because it joins. [judgment, important]
- **Our cost**: M, added to any build.

---

## 16. Our cost model (4ch)

Our price is API cost times five. What counts as our cost for an
integration: the agent's tokens to read the docs, write and test it;
relay or Worker calls during tests; hosting for any server piece
(webhooks, server-side tags); and a test account where one is needed.
It does not include the provider's own fees: those are paid by the
client to the provider, shown to the client in the estimate as
separate lines, and not multiplied by five (the owner's ruling on
third-party costs, `LEDGER.md` 4ch). [judgment, from that ruling]

Size guide (for the costing analyst to price from its rate card):

- **S**: an embed or one API call chain with the pack's existing
  connector or a plain embed. Less than one agent session.
- **M**: a new API integration with webhooks and tests.
- **L**: a headless storefront or a content system with preview and
  all pages built on it.

Quote no integration price to a client: only the two social package
prices are told; every other price waits until its cost is measured
(owner).

---

## 17. Order of work for the team [judgment]

1. Shopify headless: `connect-shopify` exists (storefront reads,
   cart, checkout, market context).
2. Telr connector (hosted page, signed call-back), because it has
   published fees, a document list and Tabby built in.
3. Tabby and Tamara (API plus widgets), then Apple Pay and Google Pay
   through the chosen gateway.
4. Consent-aware tag recipe: GTM container, GA4, Meta, TikTok, Snap,
   LinkedIn with deduplicating event IDs.
5. Booking embeds (Calendly, Cal.com, SimplyBook.me), maps, chat.
6. Content system (Sanity first), search, reviews.
7. N-Genius, Checkout.com, PayTabs only on a client's request.

## 18. Not done / not found

- Network International merchant pages returned a block (403); its
  onboarding and fees are not found.
- PayTabs, Tabby and Tamara merchant requirements and fees were not on
  the pages read.
- Checkout.com's UAE page did not load; Contentful's pricing page was
  rate-limited; Judge.me's page was blocked; LinkedIn's conversions
  page did not load.
- HubSpot and Salesforce prices were not extracted; the WhatsApp UAE
  rate figure is only in Meta's downloadable rate card.
- Library licences for Hydrogen, Sanity, Strapi, Algolia and
  Meilisearch clients were not read; only MIT, ISC, BSD or Apache-2.0
  code may become a dependency, everything else is an owner decision.
- Our firecrawl connector had no credits and `tools/web.mjs` would not
  start in this checkout (missing workspace links); pages were read
  with plain HTTP fetches and are text only. No page was loaded in a
  browser, no form was submitted and no account was created.

---

## Sources (all read 2026-12-11)

- S1: `packages/connect-crm/README.md` (repository).
- S2: `packages/pay-stripe/README.md` (repository).
- S3: shopify.dev/docs/api/storefront (auth, versions, limits, cart).
- S4: shopify.dev/docs/storefronts/headless/hydrogen.
- S5: shopify.dev/docs/storefronts/headless/hydrogen/deployments.
- S6: help.shopify.com/en/manual/online-sales-channels/buy-button.
- S7: help.shopify.com/en/manual/apps/app-types/custom-apps.
- S8: shopify.dev/docs/api/usage/access-scopes.
- S9: shopify.dev/docs/apps/build/checkout.
- S10: shopify.dev/docs/storefronts/headless/hydrogen/markets.
- S11: help.shopify.com/en/manual/taxes/include-exclude-taxes.
- S12: shopify.com/ae/pricing.
- S13: docs.stripe.com/get-started/account/activate.
- S14: stripe.com/en-ae/pricing.
- S15: stripe.com/en-ae/global.
- S16: telr.com (home) and telr.com/get-started.
- S17: docs.telr.com.
- S18: telr.com/documents-checklist.
- S19: telr.com/pricing (UAE).
- S20: docs.ngenius-payments.com (getting started, Shopify plugin).
- S21: docs.ngenius-payments.com/docs/go-live-checklist.
- S22: checkout.com/docs/get-started.
- S23: checkout.com/pricing.
- S24: site.paytabs.com (UAE and pricing pages).
- S25: developer.apple.com/apple-pay/get-started.
- S26: developers.google.com/pay/api/web/guides/test-and-deploy/
  request-prod-access.
- S27: tabby.ai/en-AE/business.
- S28: docs.tabby.ai (payment processing).
- S29: docs.tabby.ai/testing-guidelines.
- S30: docs.tamara.co (guides and API explorer).
- S31: tamara.co/en-AE.
- S32: faq.whatsapp.com (click to chat).
- S33: developers.facebook.com/docs/whatsapp/cloud-api/get-started.
- S34: developers.facebook.com/docs/whatsapp/pricing.
- S35: calendly.com/pricing.
- S36: cal.com/pricing.
- S37: simplybook.me/en/pricing.
- S38: developers.hubspot.com (forms).
- S39: zoho.com/crm/zohocrm-pricing.html.
- S40: salesforce.com/editions-pricing/small-business.
- S41: mailchimp.com/pricing/marketing.
- S42: klaviyo.com/pricing.
- S43: brevo.com/pricing.
- S44: support.google.com/analytics/answer/9304153.
- S45: support.google.com/tagmanager/answer/6102821.
- S46: developers.facebook.com/docs/marketing-api/conversions-api.
- S47: business-api.tiktok.com (events API docs).
- S48: marketingapi.snapchat.com/docs/conversion.html.
- S49: developers.google.com/tag-platform/security/guides/consent.
- S50: developers.google.com/maps/billing-and-pricing/pricing.
- S51: tidio.com/pricing.
- S52: crisp.chat/en/pricing.
- S53: intercom.com/pricing.
- S54: wpgraphql.com.
- S55: sanity.io/pricing.
- S56: strapi.io/pricing-cloud.
- S57: algolia.com/pricing.
- S58: meilisearch.com/pricing.
- S59: business.trustpilot.com/pricing.
- S60: yotpo.com/pricing.
