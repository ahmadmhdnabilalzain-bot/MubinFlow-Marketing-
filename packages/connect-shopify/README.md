# @payroll/marketing-connect-shopify

Reads a client's Shopify store through the **Storefront API** in a
market (the UAE in AED, Arabic when asked), makes and edits a cart, and
hands back the checkout address the shopper is sent to. The card is
taken on Shopify's own page: no card number, tax rule, discount or
shipping rate is ours. `createShopifyConnector(options)` gives
`setupCheck`, `readProducts`, `readProduct`, `readCollections`,
`readCollection`, `search`, `cartCreate`, `cartAdd`, `cartUpdate`,
`cartRemove`, `cartGet` and `checkoutRedirect`. Every answer is `ok` or
a refusal with a code (`src/call.ts`); Shopify's words are data.

## The key

One store and one token per client. The client gives the Headless
channel token (or a custom app's) through the secure form; it is sealed
in Secrets under purpose `site-integration` and opened for one call. It
goes only in a header and is scrubbed from every message. `public`
tokens use `X-Shopify-Storefront-Access-Token`; `private` ones use
`Shopify-Storefront-Private-Token` (our server only), plus
`Shopify-Storefront-Buyer-IP` when the call is on a buyer's behalf. No
token: `not-connected`, saying what to ask for. Tokenless reads are
allowed only if the host sets `allowTokenless`. The store must be a
`*.myshopify.com` name; anything else is refused before a call.

## What the pages say (read 2026-12-11, shopify.dev)

- Endpoint `https://{shop}.myshopify.com/api/{version}/graphql.json`;
  2026-10 is the latest version, pinned here as `DEFAULT_VERSION`.
- Tokenless reaches products, collections, search and cart at a
  complexity limit of 1,000; tags, metafields, menus and customers need
  a token (tags are asked for only when one is held).
- `@inContext(country, language)` sets the buyer's market; `Localization`
  lists the countries and languages a store sells in; `cartCreate`
  takes `buyerIdentity.countryCode` and returns `checkoutUrl`.
- Throttling is a 200 with error code `THROTTLED`; `ACCESS_DENIED` is a
  missing token or scope; a 430 is Shopify's security refusal.

## The UAE, Arabic and VAT

- `market` is `{ country: "AE", language: "AR" }`; the default is the
  UAE in English. Language is sent only as a variable, never inside the
  query text.
- A UAE answer in any currency but AED carries a `warnings` line saying
  what to set in Markets. `setupCheck` is the free read to run first:
  is the UAE market published, AED its currency and an enabled
  presentment currency, and the language offered? It returns `todo` in
  plain words and `checkoutHosts` to save for the client.
- `showPrice` splits a VAT-inclusive price (5 per cent, 500 basis
  points, as the web-developer pack carries) into gross, net and VAT in
  minor units, rounding half up, and formats it for English or Arabic.
  It writes no words: the labels ("VAT included") come from the site's
  copy, which goes through the Arabic check.

## Right first time

Every input is checked before a call: market codes, page size 1 to 50,
text, variant and cart ids, 1 to 50 lines, quantities 1 to 250, e-mail.
A checkout address is passed on only if it is https on the client's own
`myshopify.com` host or a host named for them (`checkoutHosts`); any
other is refused, so a shopper is never sent off the client's store. A
`THROTTLED` answer is remembered; a call inside the wait sends nothing.

## Not found in the pages (so guarded)

- A wait after `THROTTLED`: ours, 10 seconds (`waitMs`).
- Whether checkout opens in Arabic from the cart link alone: the market
  and the buyer decide; test it in the client's store (IG1 1.7).
- Whether a UAE store may use Shopify Payments, and plan limits on
  checkout customisation: the client's to confirm at onboarding.
- Which exact scopes a custom app needs: confirm in the live scope
  list at build time (IG1 1.3). This package asks for no Admin scope.

## Tests

Stand-ins only: a scripted Shopify behind the `Http` seam, an
in-memory vault, tokens made at run time. Nothing calls Shopify. The
GraphQL we send is parsed with `graphql` (MIT, 16.11.0, licence read
from its own `LICENSE`), a dev dependency only.
