# IG1: integrations clients ask for (part 1 of 2)

Unit IG1, round 30. Read 2026-12-11. Part 2 is `ig1-b.md`. This part
holds the reading rules, Shopify, payment gateways, wallets, pay later
and WhatsApp. Study and planning only: no code or pack was changed.

Facts carry a source number (list at the end of `ig1-b.md`, "Sources")
or `[judgment]`. `[unverified]` means the provider's page did not show
it from outside; check the live page before building. Provider fees are
the provider's own, charged to the client's own account.

## How to read each entry

- **Does**: what the visitor gets on the site.
- **Setup**: API, embed, plugin or headless.
- **Client gives**: through the secure form (the Secrets port; the key
  is never typed in chat and never lands in a repository).
- **Scope**: the narrowest access to ask for.
- **Agent can** / **Client only**: who does which step.
- **Modes**: test and live.
- **Provider fees**: the provider's own price, from its page.
- **Our cost**: the cost lines the project manager prices (4ch), then
  times five. Our cost is agent tokens, relay calls and hosting; it
  never includes the provider's fee. Size is S, M or L work.
  [judgment]

## Rules for every integration

1. One key per client and provider; sealed; opened for one call.
   The existing connectors already work this way (`packages/connect-*`,
   `pay-stripe`).
2. Test mode first. Nothing goes live until the client has seen a test
   order, form or booking with their own eyes. [judgment]
3. The client owns every account. We ask for a staff or app role, not
   the owner's password, and never take a card number. [judgment]
4. No claim of compliance or certification on a client site. Gateways
   are described as the gateway describes itself, with its page cited.
5. Third-party scripts cost speed: each one is listed with a loading
   rule (after consent, after first interaction, or server side).

## What we already have

- `connect-crm`: HubSpot and Zoho write a lead; Klaviyo reads lists
  and flows [S1]. `connect-email`: Mailgun send and read. `connect-
  whatsapp`: Cloud API templates, replies, webhooks. `connect-google`:
  Places, PageSpeed, GA4 read, Search Console read, Ads read.
  `connect-meta`: pages, Instagram, ads. `pay-stripe`: hosted Stripe
  Checkout with signed call-backs [S2].
- Playbook `forms-crm-whatsapp.md` covers the form-to-CRM handler,
  UAE phone rules and the click-to-chat link.
- Since built: `connect-shopify` (Storefront API reads, cart and
  checkout). Still missing for a client site: any UAE gateway other
  than Stripe, Tabby, Tamara, booking, a consent-aware tag manager
  recipe, CMS, search, reviews. Each is listed below with its size.

---

## 1. Shopify (first and deepest)

### 1.1 What Shopify gives us and the three ways to use it

| Route | What it is | Fit |
| --- | --- | --- |
| Theme | Liquid theme on the Online Store channel | fastest; limits on 3D |
| Headless | Our own front end on the Storefront API | award-level 3D |
| Buy Button | Embed a product or cart on any page | not advised |

- **Theme.** The client's store with a custom theme; the strongest 3D
  and motion are limited to what a theme can load. Use when the client
  wants Shopify apps and the standard checkout with the least risk.
  [judgment]
- **Headless on our own front end.** Our site (Next.js or Vite) reads
  products and carts from the Storefront API and sends the shopper to
  Shopify's hosted checkout. Shopify says the API suits "the web,
  apps, and games" and covers viewing products and collections, adding
  to a cart and checking out [S3]. This route carries full WebGL
  heroes, scroll sequences and custom product pages.
- **Hydrogen.** Shopify's React toolkit for headless commerce; its
  docs offer templates on React Router or Next.js [S4]. Hosting is on
  Oxygen, with a preview URL per deployment and CI from GitHub [S5].
  Choose Hydrogen when the client wants Shopify-hosted edge rendering;
  choose our own front end when the site is mostly story and 3D with a
  few products. [judgment] Licence of Hydrogen: MIT per its
  repository [unverified: not read this round; confirm before use].
- **Buy Button.** Shopify's help page says it does not recommend Buy
  Buttons on the Online Store or blog because they can cause problems
  with checkout, and points to cart permalinks instead [S6]. For a
  non-Shopify site, prefer the Storefront API cart and a checkout
  redirect over the Buy Button channel. [judgment]

### 1.2 Storefront API: access and limits

- Endpoint shape:
  `https://{shop}.myshopify.com/api/{version}/graphql.json`.
  On 2026-12-11 the docs list 2026-10 as latest, 2026-07, 2026-04 and
  2026-01 older, and 2027-01 as a release candidate [S3]. Pin a
  version and move it each quarter. [judgment]
- **Tokenless access** reaches products, collections, selling plans,
  search, pages, blogs, articles and cart (read and write), with a
  query complexity limit of 1,000 [S3].
- **Token needed** for product tags, metaobjects and metafields, menus
  (navigation) and customers [S3].
- **Public token**: header `X-Shopify-Storefront-Access-Token`, safe in
  a browser; capacity scales with buyers by IP; at most 100 active
  tokens per shop [S3].
- **Private token**: header `Shopify-Storefront-Private-Token`, server
  side only; got from the Headless channel, a delegate token for a
  custom app, or an existing token with unauthenticated scopes [S3].
- Rule for us: browser reads use the public token or none; anything
  with a customer, a metafield we do not want public, or a bulk sync
  runs on our server with the private token.

### 1.3 Store set-up the client does, and what an agent can do

| Step | Who |
| --- | --- |
| Open the store, pick a plan, add business details | client only |
| Add products, prices, images, collections | agent, from a sheet |
| Install the Headless channel | agent, with staff access |
| Create a custom app and its tokens | client or agent with role |
| Turn on Markets, AED, VAT-inclusive prices | agent, with staff access |
| Connect payments (Shopify Payments or gateway) | client only |
| Point the domain at the front end | client only (DNS login) |

- **Custom app.** Shopify defines it as an app built for one store,
  used to add admin features, reach store data through Shopify's APIs,
  or extend the store to other platforms with the Storefront API [S7].
  The client creates it in their admin, or gives us a staff account
  whose role allows "Develop apps". [judgment]
- **Scopes to ask for** (the narrowest that works, from the access
  scope list [S8]):
  `unauthenticated_read_product_listings`,
  `unauthenticated_read_product_inventory` and
  `unauthenticated_read_product_tags`;
  `unauthenticated_write_checkouts` and
  `unauthenticated_write_customers` only if accounts are used. For
  product sync into our own catalogue add Admin `read_products`; never
  `write_products`, `read_customers` or order scopes unless the client
  asks for that feature. Exact scope names change by version; confirm
  in the live scope list at build time. [unverified for the
  unauthenticated names]
- **Product and collection sync.** Two ways: read live through the
  Storefront API at build time and at request time with a cache, or
  copy to our catalogue with Admin `read_products` and a webhook.
  Prefer live reads with a short cache (60 seconds to 5 minutes) for
  small stores; copy only when search or filters need our own index.
  [judgment]

### 1.4 Cart and checkout

- A cart is made with the Storefront API cart mutations and returns a
  `checkoutUrl`; the shopper pays on Shopify's checkout [S3, cart
  section]. We never touch card data. This keeps the client's
  checkout, discounts, taxes, shipping rates and wallets as set in
  their admin.
- **Checkout look.** Checkout customisation is done through checkout
  UI extensions and Shopify Functions in the checkout editor [S9]. The
  depth available depends on the plan; Plus unlocks more
  [unverified: plan limits not read]. We design the pages up to the
  cart; the checkout keeps Shopify's own shell with the client's
  colours and logo. [judgment]
- **Cart permalinks** (a link that pre-loads items) are Shopify's
  advised alternative to Buy Buttons for a plain "buy now" link [S6].

### 1.5 Shopify Markets for the UAE: AED, VAT, Arabic

- Markets lets a merchant sell with local languages and currencies; a
  Hydrogen storefront must set a default language and country code so
  the right language and currency show [S10].
- **AED display.** Make the UAE a market with AED as its currency.
  Store pricing in AED if the store's base currency is AED, so no
  conversion is needed. [judgment]
- **VAT-inclusive prices.** Shopify can show tax-included prices; the
  tax is then shown as a line at checkout and the total does not
  change [S11]. UAE VAT is 5 per cent, a fact the web-developer pack
  already carries (`uae.md`); set the tax rate and registration in the
  client's admin. Client only: the tax registration number and rates.
- **Arabic.** Languages are added in Markets and translated through
  the store's translation tools. Right-to-left support in a theme was
  not confirmed on the page read [unverified]; a headless front end
  controls `dir="rtl"` and fonts itself, which is another reason to
  prefer it for Arabic sites. [judgment] Test checkout in Arabic: the
  hosted checkout language follows the market and the buyer.
- **Query by market.** The Storefront API takes a country and language
  context so prices, availability and translated fields come back for
  the visitor's market [S10, S3].

### 1.6 Shopify fees (UAE page, read 2026-12-11) [S12]

- Plans, monthly billing in USD on that page: Basic 32, Grow 92,
  Advanced 399, Plus from 2,300. First month terms: 3-day free trial,
  then most plans $1 a month for 3 months.
- Shopify Payments card rates in AED: Basic 2.9% + AED 1.00; Grow
  2.8%; Advanced 2.7%; Plus 2.5% (each + AED 1.00). Amex 3.9% on
  Basic; international 3.9% on Basic. Third-party gateway fee when
  not using Shopify Payments: 2% Basic, 1% Grow, 0.6% Advanced, 0.2%
  Plus.
- **Shopify Payments for the UAE.** Listed as a supported country
  (`skills/ecommerce` cites the supported-countries page). Whether the
  client needs a UAE company or bank account is the client's to
  confirm on that page at onboarding; this round did not read the
  requirements. [unverified]

### 1.7 Test and live

- Development stores and Shopify's bogus gateway or test mode let us
  run a full order without money [unverified: not read this round].
  The client's store goes live only when the client picks a plan and
  connects a payment method.
- Our test log: product list, collection page, add to cart, cart edit,
  checkout redirect in English and Arabic, one test order on each
  payment method, order email with VAT and AED, refund.

### 1.8 Our cost and size

- Headless storefront, 20 to 200 products: L. Cost lines: tokens for
  reading the store, building product pages and the cart, a staging
  deploy on our hosting, test runs, a Shopify test store. Theme-only
  with Markets: M. Buy-button style embed: S.

---

## 2. Cards and UAE gateways

All gateway answers below are for UAE merchants selling online.
"Local company needed" is marked from the provider's own pages; where
the page showed nothing it says so.

### 2.1 Stripe

- **Does**: hosted checkout, Payment Links, wallets. We already have
  `pay-stripe` (hosted Checkout, signed call-backs) [S2].
- **Setup**: API plus hosted page; the card never reaches us.
- **Client gives**: restricted API key and webhook secret, through the
  form. **Scope**: a restricted key that can create Checkout sessions
  and read them; no refunds or payouts. [judgment]
- **Agent can**: build the session endpoint and webhook, run test
  mode. **Client only**: verify the business to go live; Stripe says
  to "verify your business" to use a live account and test first in a
  sandbox [S13].
- **Fees**: 2.9% + AED 1.00 per successful domestic card [S14]. Other
  rates on the page: Billing 0.7% of subscription volume; Invoicing
  0.4% per one-time paid invoice.
- **Local company**: Stripe's UAE page lists the country and a
  "Licenses" section [S15]; whether a sole trader or freelancer
  qualifies was not shown. [unverified]
- **Our cost**: S (connector exists).

### 2.2 Telr

- **Does**: hosted payment page, API, plugins, payment links and QR,
  Tabby BNPL through it [S16]. States it is licensed and regulated by
  the Central Bank of the UAE [S16].
- **Setup**: JSON/remote API and hosted page; plugins for carts. Docs
  list Apple Pay and Samsung Pay remote API calls and test cards
  [S17].
- **Client gives**: store ID and an auth key from the Telr dashboard;
  in the form. **Scope**: those two values only. [judgment]
- **Client only**: the application. Telr's steps: create an account,
  complete the business profile, upload documents, submit the website
  for review, integrate while it is reviewed, then activate [S16].
- **Local company**: yes. Documents checklist for a sole business:
  trade licence, owner's passport and visa copy, and three months of
  bank statements or a bank letter with IBAN, SWIFT and account
  details; partnerships add every partner's passport and visa [S18].
  So a UAE trade licence and a bank account are needed.
- **Website check**: Telr reviews the site before activation
  [S16, S18]; our site must show prices, contact details and policies
  [unverified: checklist items not extracted]. [judgment]
- **Fees** (UAE pricing page [S19]): tiers by monthly volume. AED 0 to
  9,999: monthly AED 249, 0% transaction fee; 10,000 to 24,999: AED
  199, 2.45% + AED 1; 25,000 to 49,999: AED 99, 2.35% + AED 0.50;
  50,000+: AED 0, 2.25% + AED 0.50. International cards add 0.50% on
  the upper tiers. Above AED 500,000 a month: tailored plan.
- **Test and live**: dashboard test mode with test cards [S17];
  activation after review.
- **Our cost**: M.

### 2.3 Network International (N-Genius)

- **Does**: hosted payment page, hosted session, Web SDK, plugins
  including Shopify [S20].
- **Setup**: API with an outlet ID; docs have a sandbox, test cards
  and a go-live checklist [S20, S21].
- **Client gives**: API key and outlet ID (and a reference for the
  realm). **Scope**: those only.
- **Local company**: Network's own merchant pages returned an access
  block from outside (HTTP 403) on 2026-12-11, so onboarding
  requirements are not found. [unverified] Acquiring is normally
  through a UAE bank relationship. [judgment, check with the client's
  bank]
- **Fees**: quoted on request; not shown. [unverified]
- **Our cost**: M.

### 2.4 Checkout.com

- **Does**: payment sessions with a hosted or embedded Flow; test
  account and test cards in docs [S22].
- **Setup**: public key and secret key from the dashboard; the docs
  name scopes: public key `payment-sessions:pay` and `vault-
  tokenization`, secret key `payment-sessions` [S22].
- **Client gives**: both keys through the form. **Scope**: those
  scopes only.
- **Local company**: its UAE page did not load (404) and the pricing
  page says plans are tailored on request [S23]. Not found.
  [unverified] Fits mid-size and enterprise merchants more than small
  shops. [judgment]
- **Fees**: custom. **Our cost**: M.

### 2.5 PayTabs

- **Does**: gateway for the region with hosted page, plugins, wallets
  and BNPL options [S24]. The 2026-12-06 playbook note: PayTabs lists
  the UAE and Apple Pay, Samsung Pay, Tabby and Tamara.
- **Setup**: API and hosted page; profile ID and server key.
- **Client gives**: profile ID, server key (form). **Scope**: those.
- **Local company**: the pages read (UAE and pricing) showed no
  requirements and no fees from outside. [unverified] Treat as "a
  trade licence and bank account likely", pending the client's
  application. [judgment]
- **Our cost**: M.

### 2.6 Choosing for a client [judgment]

- Client has a UAE licence and wants the simplest local route: Telr
  (published fees, published document list, Tabby built in).
- Client sells through Shopify and is happy with Shopify Payments:
  use it, no extra gateway; add Tabby or Tamara as apps.
- Client is a start-up or has no UAE bank account yet: Stripe, if
  they pass its check; otherwise they must wait for a licence.
- Enterprise with a bank-led acquirer: N-Genius or Checkout.com.

---

## 3. Apple Pay and Google Pay

- **Does**: one-tap pay on a product, cart or checkout.
- **Both work through the gateway**: the site does not hold the wallet
  keys; the gateway or Shopify does. Telr lists Apple Pay in its API
  [S17]. [judgment: do not build Apple Pay directly]
- **Apple Pay on our own page** needs: a payment processor that
  supports it, a verified domain file served at a fixed path, and a
  merchant identity from Apple; the Apple developer pages say plan
  with a supported payment platform [S25]. The agent can serve the
  domain file; the client (or the gateway) holds the Apple merchant
  setup. [judgment]
- **Google Pay**: create a Google Pay Business Profile, submit domain
  details and screenshots for review, and use the production merchant
  ID; a supported gateway is required first [S26]. Client only: the
  business profile account. Agent can: integrate and capture the
  screenshots.
- **Test and live**: both have test environments; live needs the
  review above.
- **Fees**: none from Apple or Google in the pages read; the gateway's
  card rate applies. [unverified for Google]
- **Our cost**: S when the gateway offers the button; M for a
  hand-built button.

---

## 4. Pay later: Tabby and Tamara

### 4.1 Tabby

- **Does**: split payment at checkout, a product-page widget showing
  the instalment, and a promo snippet. Telr describes four monthly
  instalments with no interest through the Tabby partnership [S16].
  Tabby's business page says it has no-code, low-code and plugin set-
  ups for leading platforms [S27]. The site's own claims of +33%
  basket and +18% conversion are the provider's marketing, not an
  audit [S27].
- **Setup**: API (create a checkout session, then retrieve, capture
  and refund) with webhooks on every status change; the docs
  recommend webhooks and a server check of the payment status before
  capture [S28]. Or a plugin for Shopify and WooCommerce.
- **Client gives**: public key, secret key, merchant code (form).
  **Scope**: those. [judgment]
- **Client only**: the merchant application; the page names a UAE
  licence for Tabby itself, not what a merchant needs [S27]. A trade
  licence is likely; confirm on signup. [unverified]
- **Test mode**: Tabby publishes testing credentials and a testing
  checklist [S29]; live after approval.
- **Fees**: not published on the page read. [unverified]
- **Our cost**: M (API), S (plugin).

### 4.2 Tamara

- **Does**: split payment with pre-checkout eligibility, checkout
  session, widget, in-store links and QR [S30]. Tamara FZE says it is
  licensed and regulated by the Central Bank of the UAE [S31].
- **Setup**: API (eligibility check, create checkout session, order
  detail, capture, refund) with notifications; plugins for Shopify
  and WooCommerce. [S30]
- **Client gives**: API token and notification token (form).
- **Client only**: the business signup and approval. Requirements
  were not on the pages read. [unverified]
- **Test mode**: sandbox in the docs; live after approval.
  [unverified detail]
- **Fees**: not published on the pages read. [unverified]
- **Our cost**: M (API), S (plugin).

### 4.3 Placement rule [judgment]

Show the instalment on the product page, the cart and the checkout,
and keep a card path always open: the provider decides eligibility
per shopper and basket. Load each widget after first interaction; both
add third-party script weight, so measure LCP with and without.

---

## 5. WhatsApp Business

### 5.1 Click to chat (no API)

- **Does**: a button or link that opens a chat with the business.
- **Setup**: `https://wa.me/<number>?text=<encoded>`; number in full
  international format with no plus, zeros or dashes [S32]. Already
  in the playbook.
- **Client gives**: a WhatsApp number (one that can receive chats).
- **Agent can**: everything. **Client only**: owning the number.
- **Cost**: free for the link; each chat follows the client's
  WhatsApp app or API plan. **Our cost**: S.
- Track the click, not a lead. [judgment]

### 5.2 Cloud API (automation)

- **Does**: order confirmations, reminders, COD confirmation and order
  status from the client's own system. We answer no client chats.
- **Setup**: Meta developer app, a WhatsApp Business account, a phone
  number, a long-lived token, a webhook; Meta's get-started page walks
  through registering, sending a first message and a test webhook
  [S33]. We already have `connect-whatsapp` for templates, consented
  sends, replies and webhooks.
- **Client gives**: the business account and phone number ID, a
  system-user token, the app secret (form). **Scope**: messaging for
  that one account (`whatsapp_business_messaging`, management only to
  create templates). [judgment]
- **Client only**: the Meta Business verification, adding the phone
  number, display name approval, and paying Meta. Agent can: webhook,
  templates, tests.
- **Test mode**: Meta gives a test number and a limited recipient
  list in the app [S33].
- **Provider fees** [S34]: per-message pricing by category (marketing,
  utility, authentication, service), charged to the client's Meta
  account. Non-template messages are allowed only inside the 24-hour
  customer-service window, which resets with each user message. A
  free tier of service messages and free entry-point windows exist.
  The UAE is on the market list [S34]; the rate card is a download
  and its figure for the UAE was not shown on the page. [unverified]
- **Rules we keep**: consented contacts only; approved templates;
  service messages only. No WhatsApp marketing or campaign send for
  anyone (owner).
- **Our cost**: M (Cloud API with templates and a reply flow).

---

Part 2 (`ig1-b.md`): booking, CRM, email lists, analytics and pixels,
maps, chat, content systems, search, reviews, multilingual, our cost
model, the order of work and the source list.
