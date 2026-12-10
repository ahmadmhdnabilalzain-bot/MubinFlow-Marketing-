# CC3 part 3: data, commerce, app, outdoor and media-buying packs

Unit CC3, read 2026-12-10. Packs here: google-data, ecommerce,
app-marketing, out-of-home, uae-media-buying. Shortcuts and status
words are as in `cc3-paid.md` and `cc3-site.md`. Extra shortcuts, under
`packages/`: BK = brand-kit, ST = studio, MG = media-gen.

These five are mostly knowledge packs: they name no agency tool except
`google-data`, which says what the adapter does (`adapter-today.md`).
The rows are what the pack's procedures need a machine for.

## google-data (10 capabilities: 5 in, 1 part, 4 text)

| Capability | Status | File or gap |
|---|---|---|
| Places text search, UAE | IN | CG/src/places.ts; CG/tests/places.test |
| Keep only the place id (terms) | IN | CG/src/places-terms.ts; fixes.test.ts |
| Channel by handle, recent films | IN | CG/src/youtube.ts, yt-read.ts; |
| | | CG/tests/youtube.test.ts |
| PageSpeed, lab and field | IN | CG/src/pagespeed.ts; pagespeed.test.ts |
| Relay, limits, price data | IN | CG/src/relay.ts, limits.ts; relay.test |
| YouTube and PageSpeed on a key | PART | refuse `not-offered` until the host |
| | | proves the header live (README) |
| Places details, nearby, photos | TEXT | only `searchText` is called |
| YouTube search and quota use | TEXT | "the adapter makes no search call" |
| Comments of a public channel | TEXT | CG has none; own channel only, in |
| | | connect-youtube (comments.ts) |
| Any write to Google | TEXT | by design read only |

## ecommerce (9 capabilities: 1 in, 1 part, 7 text)

| Capability | Status | File or gap |
|---|---|---|
| Look at a product page | IN | SL/src/facts.ts; SL/tests/look.test.ts |
| Product schema on a page | PART | SL counts structured-data types; no |
| | | check of price, stock, review fields |
| Product feed build and validate | TEXT | product-feeds.md; no feed code |
| Merchant Center, catalogue read | TEXT | `catalogues` question refused |
| noon, Amazon ads and listings | TEXT | none; no marketplace adapter |
| Store platform read: Shopify, | TEXT | none; no store adapter |
| WooCommerce, Salla, Zid | | |
| Price, promotion and margin maths | TEXT | pricing-promotions.md |
| Checkout test, payment methods | TEXT | SL never types or submits |
| Retail-media measurement read | TEXT | retail-media-measurement.md |

## app-marketing (9 capabilities: 0 in, 1 part, 8 text)

| Capability | Status | File or gap |
|---|---|---|
| Store screenshots, preview film | PART | MG and ST make pictures and film; |
| | | DP holds no store-listing profile |
| Store listing read (Apple, Play) | TEXT | none |
| ASO keyword and rank tracking | TEXT | none |
| Apple Ads, Google App campaigns | TEXT | ids absent; no connector |
| Meta app-install campaign | TEXT | CM/src/ads-plan.ts:50: only awareness, |
| | | traffic, engagement objectives |
| Attribution partner, SKAN reads | TEXT | none |
| Deep-link and universal-link check | TEXT | SL reads web pages only |
| Push and in-app message send | TEXT | none |
| Retention and uninstall read | TEXT | none |

## out-of-home (8 capabilities: 0 in, 4 part, 4 text)

| Capability | Status | File or gap |
|---|---|---|
| Check a film against a screen | PART | DP/src/check.ts is the checker, with |
| spec (size, fps, codec, length) | | no OOH or DOOH profile; |
| | | edit/src/probe.ts reads a file |
| Type size, contrast, glance read | PART | BK/src/legible.ts and ST/src/ |
| | | layout-check.ts measure type and |
| | | contrast; not at a viewing distance |
| Bilingual lock-up layout | PART | BK/src/lockups.ts; engine arabic |
| | | checks (EN/arabic*.ts); no OOH layout |
| Restricted-content flags | PART | EN/regulated.ts reads a licence; |
| | | MK/flagger.ts flags pieces; no OOH rules |
| LED wall test card | TEXT | none; a studio composition could |
| | | render one |
| Loop and motion proof render | TEXT | ST renders films; no owner loop rule |
| Daypart and weather plan | TEXT | none |
| Approvals and permits status | TEXT | human by nature; no tracker |

## uae-media-buying (7 capabilities: 0 in, 1 part, 6 text)

The pack says "a person releases and signs every purchase": no tool
places an order, and none should. Placing is out of scope here.

| Capability | Status | File or gap |
|---|---|---|
| AED price from a quoted rate | PART | `rates` port, AED per US dollar |
| | | (MK memory/rates.ts); no media pricing |
| Dated rate ranges as data | TEXT | rates-and-budgets.md is prose |
| Media maths: CPM, reach, flighting | TEXT | no calculator |
| Proof-of-play, make-good check | TEXT | dooh-proof-of-play.md |
| Geo-test and brand-lift design | TEXT | no design or read code |
| Retail-media and CTV report read | TEXT | none |
| Radio, press, audio schedules | TEXT | none |
