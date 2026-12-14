# Merchant Center feeds: sources, attribute rules and diagnostics

Use when products come from a feed (Shopping, Performance Max with a
feed, dynamic remarketing, free listings) and items are disapproved,
thin or mispriced. Campaign build is in [PMax and
Shopping](../../playbooks/pmax-shopping.md); the ecommerce pack holds
product-feed design. This file is the Merchant Center settings
reference.

Decision rule: one primary source per catalogue, supplemental sources
for fixes, rules for transformations; the site, the feed and
checkout must show the same price and stock.

Map: sources from "Sources"; the spec from "Required data"; rules
from "Attribute rules"; checks from "Diagnostics routine".

## Sources

Ways to add products: auto-sync from the store using schema.org
markup, a platform connection, a file (scheduled fetch or upload), a
Google Sheets template, one by one, or the API [S9126]. A product
managed by a non-automatic method is no longer updated by auto-sync
[S9126]. Starting point: platform connection for Shopify, WooCommerce
and similar; a scheduled file for a custom shop; never two primaries
for the same products.

Supplemental sources update or add attributes to existing products;
they cannot add or remove products and cannot stand alone; the
product ID must match the primary exactly, and the feed label and
language must match too [S9123]. Use one to add `custom_label_0`
(margin band) without touching the shop's export. Regional inventory
sources override price or stock for chosen regions but do not add
products [S9123].

## Required data

From the product data specification [S9124]:

- Title: plain text, at most 150 characters. Description: at most
  5,000. No promotional wording, no keyword lists.
- Price: the real price with ISO 4217 currency; it must match the
  landing page, structured data and checkout, and must be buyable
  without joining a programme. Do not submit 0.
- Tax: the US and Canada exclude tax; for all other countries,
  including the UAE, include VAT in the price [S9124]. Send AED
  with VAT in; a feed that sends the net price will be disapproved
  for a mismatch.
- Availability: in_stock, out_of_stock, preorder, backorder; a price
  must stay visible when out of stock; preorder needs an availability
  date.
- Image: crawlable, not scaled up, no promotional text, watermarks or
  borders, no placeholder; AI-generated images must keep their
  metadata tag [S9124].
- Identifiers: GTIN, MPN and brand. Send `identifier_exists` = no only
  where the category lacks them (apparel without a brand, media
  without GTIN, other items with neither GTIN nor brand and MPN)
  [S9124]. Never invent a GTIN.

## Attribute rules

Google renamed feed rules "attribute rules"; they need the "Advanced
data source management" add-on under Settings, Add-ons [S9123]. Steps:
Data sources, a primary source, Attribute rules tab, add a rule for an
attribute, Save as draft, Test rules, Apply changes [S9123]. Rules run
in order (cascading), and a Clear operation stops other rules on that
product [S9123]. Operations: Set to (combine columns and static text),
Extract, Take latest. Custom attributes hold a value for later use
without changing the original, such as keeping "burgundy" in colour
while adding "red" to the title [S9125].

Rule: never fix in the rule what the shop can fix once; rules suit
what the shop cannot produce, such as an Arabic title prefix, a
`custom_label` from price, or a brand added to titles.

## Diagnostics routine

1. Open the diagnostics for each source weekly; sort by affected
   items, fix the largest group first.
2. Price or availability mismatch: compare feed, page and checkout;
   usual cause is a stale scheduled fetch or VAT excluded.
3. Missing identifier: check the category rule before adding data.
4. Image error: replace; never crop a banner into a product image.
5. After a fix, wait for the next fetch; do not re-upload every hour.
6. Policy issues route to [disapproval](../../playbooks/disapproval.md)
   and the
   [Google policy file](../../playbooks/google-policy-and-verification-uae.md).

## Choosing

- Auto-sync from markup: fits a small shop with clean schema; does
  not fit a catalogue needing titles rewritten.
- Platform connection: fits Shopify or Woo; hands feed control to the
  plugin.
- Scheduled file plus attribute rules: fits a custom or ERP-fed shop
  with messy titles.
- Supplemental feed for labels: fits margin-based bidding; does not fit
  adding products.
- Arabic and English: one catalogue per language and country with its
  own feed label, matched to the campaign language [judgment].

Failure modes: two primary sources fighting; prices without VAT;
promotional text in titles; a supplemental feed with a different
feed label, so nothing links.
