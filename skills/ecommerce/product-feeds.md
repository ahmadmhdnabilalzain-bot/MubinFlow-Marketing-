# Product feeds for shopping ads and catalogues

Verified: 2026-12-14 against Google Merchant Center. Sizes and
limits have their home in [platform-specs](../platform-specs/SKILL.md);
the feed limits below come from Google's specification page and yield
to that pack if it differs. Re-check the page before a client audit.

## Required and strongly advised attributes

- `id`, `title`, `description`, `link`, `image_link`, `price`,
  `availability`: required. Title is plain text up to 150 characters;
  description up to 5,000 characters. [S9]
- `availability` takes in_stock, out_of_stock, preorder or backorder,
  and must match the landing page, checkout and page markup. An out of
  stock item must still show its price. [S9]
- `brand` and `gtin` (UPC, EAN, ISBN or ITF-14, up to 14 digits per
  value): GTIN is strongly recommended when one exists. Use the real
  manufacturer code; invented codes cause mismatches. [S9]
- `image_link`: crawlable by Googlebot; new minimum 500 by 500 pixels
  enforced from 31 January 2027. [S9]
- Shipping: set it in Merchant Center account settings first and use
  the item attribute only to override. Handling time (days to hand to
  carrier) and transit time are separate fields counted in business
  days; default business days are Monday to Saturday. Shipping speed
  and cost are the most common reasons shoppers abandon. [S10]
- Submit shipping promotions through the promotions data source, not by
  changing the price. Do not put duties in the shipping cost. [S10]

## Re-read 2026-12-14 [S14453]

Merchant Center's product data specification still gives title 150
characters, description 5,000 (read again [S20011]),
additional_image_link up to 10 images, and the image minimum of
500 x 500 pixels enforced from 31 January 2027. The shipping page
defines handling time (order to carrier hand-off) and transit time
(hand-off to delivery), both in business days, with min and max
sub-attributes.

## Title formula

Brand + product type + key attributes (size, colour, count, origin).
Put the words shoppers search first, because the start of the title is
what shows. [judgment] Do not add promotional text such as "free
delivery" or "sale"; promotional text in titles is a policy issue.
[judgment]

## Common disapprovals and fixes

- Price or availability mismatch: feed differs from the landing page.
  Fix by syncing feed and store on a schedule at least daily, and
  immediately on stock-out via the platform's integration. [S9]
- Missing or invalid GTIN: add the code or set the identifier-exists
  flag to no only for custom products. [S9]
- Image problems: watermark, text overlay, placeholder, below size. [S9]
- Misrepresentation: unclear business information, missing contact
  or return details, claims not true. [S11]
- Landing page unusable: broken, paywalled or not professional
  enough. [S11]
- Missing shipping for a served country. [S10]

## Feed hygiene routine

1. Weekly: open the diagnostics, group issues by attribute, fix the
   largest group first.
2. Monthly: review the products with impressions but no clicks and
   rewrite titles and images.
3. Per campaign: exclude out-of-stock and low-margin items; split by
   margin tier using custom labels (custom_label_0 to 4). [S9][judgment]
4. Done when disapproved products are under 2 per cent of the feed and
   every active campaign group has a margin label. [judgment]

## Other catalogues

Meta's catalogue reference, read 2026-12-14 [S16625]: feeds come as CSV,
TSV, RSS XML or Atom XML, or a connected Google Sheet, with a template
downloadable from Commerce Manager. Field limits: id 100 characters
(use the SKU, one per item, same case on every upload), title 200,
description 9,999, brand 100, image JPEG or PNG at least 500 x 500
and under 8 MB, availability in US English (in stock, out of stock,
preorder), price as a number, a space and the ISO 4217 code, with a
full stop for the decimal and no symbol (for example 99.00 AED), link
starting http or https. The page now labels these fields
"Recommended" rather than required, so a missing one lowers match
quality instead of always blocking the item. The TikTok catalogue
page was not found by search on the same day [unverified].

## Rimal Roastery worked example

Feed of 46 products. Custom label 0 = margin tier (A over 60 per cent,
B 50 to 60, C under 50). Subscription sets get label A and a separate
campaign. Titles lead with origin and roast. Beans are weight-priced
variants: submit each as its own item with an `item_group_id`.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Custom labels as the control surface.** Use custom_label_0 for
   margin tier, 1 for lifecycle (new, best seller, clearance), 2 for
   season (Ramadan, summer), 3 for price band, 4 for stock depth;
   campaigns and bids follow labels, not product names [judgment].
2. **Title tests.** Change titles for 20 products with high
   impressions and low clicks, hold 20 as control, and read
   click-through after four weeks [judgment].
3. **Supplemental feeds.** Keep promotions, labels and Arabic titles
   in supplemental sources so the main feed can be re-exported
   without losing them [judgment; confirm in Merchant Center help].
4. **Image audit before 31 January 2027:** list every item under 500
   x 500 pixels and replace before the date [S14453].

## Choosing
- Under 100 products: platform integration feed, manual label
  work. Not a feed tool with a monthly fee.
- Large catalogue with price changes: scheduled feed fetch at least
  daily plus stock events. Not a manual upload.
- Arabic store: a separate Arabic feed or language feed with Arabic
  titles; do not paste translated titles over the English ones.

## Traps
- A feed price that differs from the final price the shopper pays on the
  page (a client's consumer prices in the UAE include 5 per cent VAT).
- Invented GTINs; use the manufacturer's real code or none.
- Promotional text in titles ("sale", "free delivery").

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S9] [S10]
[S14453] [S11].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
