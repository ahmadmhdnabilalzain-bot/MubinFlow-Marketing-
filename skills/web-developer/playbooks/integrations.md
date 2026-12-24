# Playbook: integrations clients ask for (Shopify first)

Verified: 2026-12-11. Shopify settings re-read 2026-12-14 from
shopify.dev: authentication, Storefront API, versioning, Hydrogen
[S20640][S20641][S20642][S20643]. The two Shopify Help Center pages
(S220, S221) refuse plain fetches and were read through TinyFish
fetch_content on 2026-12-14 [S20646][S20647], which update [S220][S221].

**Trigger**: a client site needs a store, payment, pay later, chat,
booking, CRM, email list, pixels or a content system.
**Inputs**: the `site-spec` integration list, the host plan, the
client's accounts. **Output**: each integration working in test mode,
shown to the client, then live after the release.
Part two: [gateways, messaging and the rest](integrations-more.md).

## Rules for every integration

1. **The client owns every account** and pays the provider directly;
   we ask for a staff or app role, never the owner's password, and
   never take a card number. Provider fees are not ours and carry no
   mark-up. [judgment]
2. **Keys through the secure form only**, one key per client and
   provider, narrowest scope, with an end date. Never in chat, email,
   notes, logs or the repository. The agent never reads the value.
3. **Test mode first.** Nothing goes live until the client has seen a
   test order, form or booking. [judgment]
4. **Every third-party script has a loading rule**: after consent,
   after first interaction, or server side. Measure LCP with and
   without it. [judgment]
5. **Describe a provider as it describes itself, with its page cited;**
   never claim compliance or certification on the client's behalf.
6. **Ask only what is missing, once** (see [brief to build](brief-to-build.md)).

## Shopify: three routes

- **Theme**: a Liquid theme on the Online Store; fastest, with limits
  on heavy 3D. Choose it when the client wants Shopify apps and the
  standard checkout with least risk. [judgment]
- **Headless on our own front end**: our site reads products and carts
  from the Storefront API and sends the shopper to Shopify's hosted
  checkout; it carries full WebGL heroes and scroll scenes. [S219]
- **Hydrogen**: Shopify's headless toolkit: commerce parts added to the
  framework you already use, with starter templates on React Router
  or Next.js (page read 2026-12-14). [S20643] Choose it when the
  client wants Shopify's own storefront parts and hosting path. The
  npm package `@shopify/hydrogen` 2026.10.4 declares licence MIT
  (registry read 2026-12-14) [S20644]; read the repository's licence
  file before the first build. [judgment]
- Buy Button channel: Shopify's page (read 2026-12-14) no longer says
  "not recommended". It puts buttons on a non-Shopify site or blog,
  is included in all plans, needs a supported payment gateway for the
  country, and also makes cart permalinks. Fits a client blog with a
  few products; misfit: a branded storefront, which needs the
  Storefront API. [S20646][judgment]

## Shopify: set-up

1. **Plan the access.** A custom app is built for one store and
   reaches data through Shopify's APIs; it is now created in the Dev
   Dashboard (legacy custom apps date from before 1 January 2026),
   and the user needs the App developer role, or on Plus the Build
   and manage apps permission. The client assigns the role or makes
   the app. [S20647] Done when the access is recorded with its scopes.
2. **Ask the narrowest scopes**: read product listings and inventory,
   and checkout write; add customer write only if accounts are used.
   Never ask for product write, customer read or orders unless the
   feature needs it. Confirm names in the live scope list at build
   time, since they change by version. [unverified for exact names]
3. **Pin the API version**; the guide tells the client to move it each
   quarter (4rz). Shopify ships a
   version on the first day of each quarter at 5pm UTC; a stable
   version is supported at least 12 months. On 2026-12-14 the table
   shows 2026-10 latest stable, 2027-01 a release candidate, and
   2025-10 and older unsupported. A pinned version older than twelve
   months stops working; put its end date in the register. [S20642]
4. **Read through the Storefront API.** Tokenless access covers
   products, collections, selling plans, search, pages, blogs and the
   cart, under a query complexity limit of 1,000. Product tags,
   metaobjects, metafields, the menu and customers need a token. A
   public token (header `X-Shopify-Storefront-Access-Token`) may sit
   in the browser; anything with a customer, a private metafield or a
   bulk sync runs on the client's server with the private token (header
   `Shopify-Storefront-Private-Token`), kept secret and scoped
   narrowly. Apps can hold 100 active storefront tokens per shop.
   [S219][S20641]
5. **Cart and checkout.** Create the cart through the API and send the
   shopper to the returned `checkoutUrl` (query it when the buyer is
   ready; with a customer token on the cart it opens a logged-in
   checkout) [S20645]; Shopify's checkout keeps
   discounts, tax, shipping and wallets as set in the client's admin.
   We never touch card data. [S219]
6. **Markets for the UAE.** AED prices (VAT only if the client is registered)
   and Arabic are set in the client's admin; a headless front end controls
   `dir="rtl"` and fonts itself. Test the hosted checkout in Arabic. [judgment]
   The client sets the tax registration and rates.
7. **Cache reads** 60 seconds to 5 minutes; copy to our own catalogue
   only when search or filters need an index. [judgment]
8. **Test log**: product list, collection, add to cart, cart edit,
   checkout redirect in English and Arabic, one test order on each
   payment method, order email with the AED total, a refund. Done when
   every line has a screenshot in the `qa-report`.

The client does: open the store and pick a plan, connect payments,
and point the domain (see [host and domain set-up](host-and-domain-setup.md)).
Fees on the client's plan are read from Shopify's own pricing page at
quote time, not quoted from memory.

## Failure modes

- Putting a private token in browser code. Catch: the secrets scan.
- A headless site that drops discount codes at checkout. Catch: the
  test order with a code.
- A script tag on the thank-you page for the purchase event. Catch:
  use the platform's checkout events (see
  [tracking](tracking-implementation.md)).

## Choosing

- **Theme, headless or Hydrogen for Shopify**: theme for most
  catalogues and apps; headless on our front end when a WebGL hero or
  scroll scene is the idea; Hydrogen when the client wants Shopify's
  commerce parts inside React Router or Next.js and the repository
  licence has been read. Buy Button only for a blog with a few
  products.
- **Direct API, or a connector app**: a connector for one-way syncs the
  client can see (form to CRM); direct API only when the logic needs
  retries, mapping or a webhook queue.
- **Read live, or cache**: cache reads 60 seconds to 5 minutes; never
  cache carts or prices at checkout.
- **Key location**: server-side for any key that can write; a public
  token in the browser only for read-only storefront data.
- **Trap**: a provider described from memory; read its page the day you
  write the line and cite it.
