# Dynamic and programmatic creative

Verified: 2026-12-14

Read when one ad must become many: product feeds, location, weather,
audience or time. Specs live in the
[specs pack](../../../platform-specs/SKILL.md); test design in
[creative-testing](../../playbooks/creative-testing.md).

## What a top practitioner holds

Dynamic creative is a template with rules, not a pile of ads. The
director designs the template, the asset kit and the rule table, then
checks the worst combination, not the best.

## Method 1: the asset kit

- Rule: supply the platform's full asset set so the system can compose.
  Google responsive display ads take images at 1.91:1 (1200 x 628,
  minimum 600 x 314) and square 1:1 (1200 x 1200, minimum 300 x 300),
  logos 4:1 (1200 x 300) and 1:1 (1200 x 1200), up to 5 MB each;
  short headlines up to 30 characters, one long headline up to 90, and
  up to 5 descriptions [S8505].
- Starting point: build every image with a safe zone so any crop holds
  the product; keep text out of images.
- Trap: a headline that reads wrongly when joined to any description.

## Method 2: rule table

- Rule: write rows as "if [signal] then [message, image, offer]" and a
  default row for no signal. Every row has an owner and an expiry.
- Starting point: 3 to 5 rows; more rows without volume starve each
  row of data [judgment].
- Depart when: the feed is large (a retail catalogue): rules by
  category, not by item.

## Method 3: worst-case review

- Check the longest name, the shortest, a missing price, an Arabic
  name inside an English line, a sold-out item, a price with a long
  digit string. Use the
   [digits and bidi](../../../uae-market/digits-and-bidi.md)
   rules for mixed text.
- Trap: approving the three prettiest renders.

## Method 4: brand and claim guards

- Lock logo, colour and legal line; rules may change text and image
  only inside approved slots. Price and offer text must match the
  live feed within the hour; stale prices are a claim problem (see
  [compliance](../../../compliance/SKILL.md)).
- Weather or location triggers need a taste check: no joke on a rainy
  day for a flood-hit area.

## Method 5: test, then trim

- Each row is a hypothesis; kill rows with no lift after the planned
  sample, not early.

## Choosing

| Brief | Fit | Not this, because |
|-------|-----|-------------------|
| Retail catalogue | Feed-driven template | Hand-made cut per item |
| Two products | Hand-made variants | Dynamic overhead |
| Local offers | Location rule | One national film |
| Brand film | None | Dynamic dilutes craft |

## Worked example

Brief: Dinar Mart (invented grocer) weekly offers. Template: product
left, price badge right, logo top. Rules: Monday basket by emirate;
default: national basket. Worst case: a 42-character English name over
an Arabic price tag: wraps to two lines at 20 pt; fixed by a character
cap in the feed. Gate: price check against the feed at 09:00.
