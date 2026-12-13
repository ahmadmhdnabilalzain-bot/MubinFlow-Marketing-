# Product feeds for shopping ads and catalogues

Verified: 2026-12-06 against Google Merchant Center. Sizes and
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

Social catalogues (Meta, TikTok) take similar fields; confirm their
current required attributes on each platform's page before building.
[unverified]

## Rimal Roastery worked example

Feed of 46 products. Custom label 0 = margin tier (A over 60 per cent,
B 50 to 60, C under 50). Subscription sets get label A and a separate
campaign. Titles lead with origin and roast. Beans are weight-priced
variants: submit each as its own item with an `item_group_id`.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
