# Specs: parity-seo-checks (S19, S20, S21)

Written 21 December 2026 before the build, one spec per check group.
Slice of `other-services.md` ("Left, spec only"). All three add page
checks to `packages/site-audit`, so they are built one after another.

## Shared rules

- A check reports a fact (the address, the element, the number) and one
  piece of advice. It never says a change will raise rankings,
  conversions or sales. No compliance claim. UAE only: Arabic call to
  action words are read as well as English; the currency named is AED.
- Path: `audit()` in `audit.ts` calls `pageChecks`; the search order's
  `audit-technical`, `audit-onpage` and `audit-local` steps
  (`packages/worker-service/src/search-adapters.ts`) call `audit()`, and
  `sections.ts` files each new finding in a section. No new door.
- Facts come from `parse.ts` (`factsOf`) through a new helper file, so a
  page is parsed once. The checks live in `checks-cro.ts`,
  `checks-engines.ts` and `checks-store.ts`, called from `pageChecks`.
- Each rule has an id, a level, an owner pack and a fix text in
  `rules.ts`. An id with no rule throws, so a check cannot ship unnamed.
- Limits stated in the finding text or the spec: the audit reads markup
  order, not pixels (the browser step measures layout separately); it
  sees no analytics.

## S19: CRO checks (owner `cro-specialist`)

Source: the `cro-specialist` pack (`site-audit-fix-list.md`, forms and
lead flows).

- `cro-cta-missing`: fires when a page that is the home page, or has a form or
  a buy button, has no call-to-action element at all. Evidence: url, element
  `a, button`, "none found".
- `cro-cta-below-fold`: fires when the first call-to-action element comes
  after the 60th element of the body (a markup-order estimate of "above the
  fold"). Evidence: url, the element, its position.
- `cro-form-long`: fires when a form asks for more than 6 fields (text-like
  inputs, selects, textareas; hidden, submit, checkbox and single search boxes
  not counted). Evidence: url, `form`, the count.
- `cro-no-trust-marks`: fires when the home page shows none of: review or
  rating words, licence words, guarantee or warranty words, secure payment
  words, client or years-served words (English or Arabic), in text or picture
  alt text. Evidence: url, `body`, "none of 5 kinds".

A call to action is an `a`, `button` or `input[type=submit]` whose text
or link matches an action word (English: book, buy, order, shop, quote,
call, enquire, get started, sign up, add to cart, WhatsApp; Arabic: احجز,
اطلب, اشتري, تسوق, اتصل, تواصل, ابدأ, سجل, عرض سعر), or a `tel:` or
WhatsApp link.

Test (fails without the change): a fixture page with a call to action
inside the first 60 elements passes; one buried after 80 elements is
flagged; a 9-field form is flagged and a 3-field form is not; a home page
with "Rated 4.8 by 120 clients" passes and one with none is flagged;
Arabic action words count; every finding names `cro-specialist`.

Free proof: a made-up local page set (bakery site and a one-product shop)
through `audit()`; filed.

## S20: other-engine checks (owner `seo-specialist`)

Source: `skills/seo-specialist/frameworks/other-engines.md` (Bing setup,
YouTube and video, crawler parity: raw HTML must carry the content
because other crawlers may not render script).

- `engine-raw-html-thin`: fires when a page's raw HTML has under 200
  characters of visible text and 3 or more scripts, so a crawler that does not
  run script sees little. Evidence: url, `body`, "N chars, M scripts".
- `engine-bing-tag-missing`: fires when the home page has no `msvalidate.01`
  meta tag. Low level; the text says Bing can also be verified by file or by
  DNS, which the audit cannot see. Evidence: url, `meta[name=msvalidate.01]`.
- `engine-video-no-markup`: fires when a page embeds a YouTube or Vimeo frame
  or a `video` element and its JSON-LD names no `VideoObject`. Evidence: url,
  the embed, its address.

Not built (no way to test it from one request): comparing what Bingbot
and Googlebot are served; IndexNow key files; marketplace listings.
These stay as pack advice and are named as left in the report.

Test: a script-only page is flagged and a text page is not; the Bing
tag clears the finding; a YouTube iframe with and without `VideoObject`.

## S21: store checks (owner `seo-specialist`)

Source: `skills/seo-specialist/playbooks/store-seo.md` (product page
markup, price in markup must match the page).

A page is product-like when it has a buy button or add-to-cart words and
a visible price in AED, or its JSON-LD has a `Product`.

- `store-no-product-schema`: fires when a product-like page has no `Product`
  JSON-LD. Evidence: url, `script[type=application/ld+json]`.
- `store-offer-incomplete`: fires when a `Product` has no offer, or its offer
  lacks price, `priceCurrency` or `availability`. Evidence: url,
  `Product.offers`, the missing field.
- `store-currency-not-aed`: fires when `priceCurrency` is present and is not
  AED. Evidence: url, `Offer.priceCurrency`, the code.
- `store-price-mismatch`: fires when the price in the markup is not among the
  prices shown on the page. Evidence: url, `Offer.price`, "markup 49, page
  59".

Prices are the client's own public figures read from their page; they
are evidence, never ours (4ro bars our own prices only).

Test: a complete product page passes all four; one with no markup, one
with a bare `Product`, one in USD and one with a different page price
each raise exactly the matching finding.

Free proof: the same made-up page set; each store fault is planted on
its own shop page, and the complete product page raises none.
