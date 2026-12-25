# Google Ads build example: Rawnaq Home Decor, Performance Max

Verified: 2026-12-13

Fictional online home-decor shop in Dubai with a Merchant Center feed.
Goal: online sales. Budget AED 9,200 a month. Average order AED 420;
break-even cost per sale AED 120; target AED 60.

Destination: website checkout

Figures are invented for teaching, not benchmarks. Method:
[PMax, Demand Gen build](../../playbooks/google-ads-pmax-demand-gen-build.md).

## Every setting chosen

- Campaigns: an exact-match brand Search campaign (own budget) and one
  Performance Max with brand exclusion on [S4265][S4253].
- Goal: purchase primary with its value; enhanced conversions on
  [S4259].
- Bid: Maximise conversion value, no target, until values are trusted
  and 15 conversions in 30 days exist; then Target ROAS [S4256].
- Budget: AED 300 a day (9,120 over 30.4 days). That is under 10 x 60,
  so no target at launch; size it again when a target starts [judgment].
- Asset groups: one per category (lamps, rugs, mirrors); 8 headlines,
  2 long, 3 descriptions, 5 images at 1.91:1, 1:1 and 4:5, 2 videos
  [S4250][S4252]. Images keep content in the centre 80% [S4267].
- Signals: consented customer list (540-day rule [S4272]).
- URL expansion on; text customisation reviewed weekly [S4251].

## The build as JSON (the checker passes it)

```json
{ "platform": "google", "client": { "sector": "shop" },
  "budget": { "daily": 300, "monthly": 9200 },
  "google": { "bid": "max_value", "type": "pmax" },
  "conversions": { "primaryCount": 1, "enhanced": true },
  "lists": { "customerMatch": true, "consented": true },
  "pmax": { "headlines": ["Lamps", "Rugs", "Mirrors", "Free delivery",
      "Dubai home decor", "New arrivals", "Gift ideas", "Sale"],
    "longHeadlines": ["Home decor delivered across the UAE",
      "Lamps, rugs and mirrors for every room"],
    "descriptions": ["Shop lamps, rugs and mirrors.",
      "Delivery across the UAE.", "Easy returns."],
    "businessName": "Rawnaq", "images": 5, "hasBrandSearch": true,
    "brandExclusion": true } }
```

## The non-expert's version

One asset group for all products, no brand exclusion, Target ROAS of
800% set on day one, two images.

- PMax takes brand searches and reports them as new sales.
- A Target ROAS with no history stops spend [S4256].
- Two images is under the four recommended [S4250].

Cost to the client: AED 9,200 reports a good ROAS that Search brand
would have earned anyway.

## Traps in this case

- **Performance Max reporting brand sales as new.** Brand exclusion
  and a separate exact brand campaign keep the numbers honest.
- **A Target ROAS on day one.** With no history it can stop spend;
  maximise value first.
- **Untrusted values.** The purchase value must match orders before
  any value bid.
- **One asset group for all products.** Lamps, rugs and mirrors need
  their own themes and images.
- **Feed errors.** A disapproved product drops out silently; check
  Merchant Center weekly.
- **Customer list without consent.** Uploads only with consent on
  record.

## Choosing

- **Performance Max or Standard Shopping.** Performance Max when
  conversion volume and assets exist; Standard Shopping when control
  of products and search terms is the need.
- **URL expansion on or off.** On for a catalogue shop; off when
  landing pages must be fixed.
- **Value or conversions goal.** Value, once order values pass
  reliably.
