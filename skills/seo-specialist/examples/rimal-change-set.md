# On-page and technical changes to implement (`seo-change-set`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `seo-audit` v1, `keyword-map` v1
- Sign-off: `performance-lead`, 2026-12-09
- Release: Omar, 2026-12-14, level 1

## Scope and purpose
- Change set id: CS-02
- Site: `rimalroastery.example`
- Classes: content, template, robots, indexing
- Answers: F-03, F-05, K-02, K-05
- Planned launch: one week after the January 2027 core update ends
- Applied by: `web-developer`, only with the client's grant on their own
  platform and their yes for this set; we never hold a client's password.
- Test or rollout: test

## Changes
| Id | Strand | Page | Change | Priority | Effort |
|----|--------|------|--------|----------|--------|
| CR-01 | SEO | /collections/whole-bean-coffee | Title, H1, intro | 1 | 2 h |
| CR-02 | SEO | /collections/gift-boxes | Title, dates, sitemap | 2 | 2 h |
| CR-03 | SEO | Product template | Title pattern, markup | 3 | 6 h |
| CR-04 | SEO | robots.txt | Disallow filter parameters | 4 | 1 h |
| CR-05 | AEO | /guides/how-to-brew | Answer block under question | 5 | 2 h |
| CR-06 | SXO | /collections/gift-boxes | Order button, first screen | 6 | 3 h |

## Strands
| Strand | Changes | Check before | Check after | Report line |
|--------|---------|--------------|-------------|-------------|
| SEO | CR-01 to CR-04 | Titles, index | Live page | Non-brand clicks |
| AEO | CR-05 | No answer block | 45-word answer | Answer pages |
| SXO | CR-06 | Button on 3rd screen | Button on 1st, phone | Orders per visit |

## Field changes
- CR-01 title: "Whole Bean Coffee – Rimal Roastery" to "Fresh Roasted
  Whole Bean Coffee UAE | Rimal Roastery"; cluster K-02.
- CR-01 H1: "Whole bean coffee" to "Whole bean coffee, roasted in
  Dubai"; K-02.
- CR-01 body: none to a 150-word intro linking to the brewing guide;
  finding F-05.
- CR-01 Arabic title on the paired page /ar/collections/whole-bean-coffee:
  "Whole Bean Coffee – Rimal Roastery" to حبوب قهوة كاملة محمصة طازجة في
  الإمارات | رمال (freshly roasted whole bean coffee in the UAE | Rimal);
  K-02.
- CR-02 title: "Gift boxes" to "Coffee Gift Box Dubai and UAE | Rimal
  Roastery"; K-05.
- CR-05 body: none to a 45-word answer under "How much coffee per cup?",
  then the guide; no claim in it needs the client's checker; K-02.
- CR-06 body: order button after the third screen to a button on the
  first screen of a phone, with delivery dates beside it; K-05.
- CR-02 body: no dates to Eid and December delivery dates; K-05.
- CR-03 title: "{Product}" to "{Product} {Roast} Coffee {Weight} |
  Rimal"; finding F-03.
- CR-04 robots: allows filters to disallow sort_by, filter. and q=;
  finding F-03.

## Template rules
- Pattern: product title is product, roast, weight, brand.
- Fields drawn on: product name, roast level, weight, brand field.
- Samples: Ethiopia Guji Light Roast Coffee 250g | Rimal
- Samples: Colombia Huila Medium Roast Coffee 1kg | Rimal
- Samples: Brazil Santos Dark Roast Coffee 250g | Rimal
- Samples: Rimal House Blend Medium Roast Coffee 500g | Rimal
- Samples: Kenya AA Light Roast Coffee 250g | Rimal
- Edge cases: a name over 70 characters drops the weight first.
- Edge cases: a missing roast field uses the origin.
- Edge cases: Arabic products use the Arabic name and the paired URL.

## Redirects
| Old URL | New URL | Status | Reason |
|---------|---------|--------|--------|
| /collections/ramadan-2025 | /collections/gift-boxes | 301 | Retired |

## Do not touch
- /products/ethiopia-guji-250g: position 2 for its head term, good CTR.

## Checks and rollback
- Checks: change-set review checklist, on staging and within an hour of
  launch.
- Checks run by: `seo-specialist`
- Rollback: restore the theme file within an hour.
- Rollback decided by: `performance-lead`

## Measurement
- Metric and comparison set: non-brand clicks to 70 changed product
  pages against 70 matched control pages.
- Window: six weeks from launch
- Excluded dates: any announced Google rollout and peak gifting weeks
- Keep if: variant clicks are above forecast and the interval excludes
  zero.
- Reverse if: non-brand clicks fall 15 per cent below forecast for two
  weeks with no external cause.
- If inconclusive: extend the window by four weeks.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Intro copy for category pages (150 words each) | `copywriter` | 2026-12-10 |
| Theme revert tested on staging | `web-developer` | 2026-12-12 |
| Client approval of the intro copy | Layla, founder | 2026-12-11 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Apply CR-01 to CR-04, send the `qa-report` | 2026-12-14 |
| `copywriter` | Write category intros, brief B-05 | 2026-12-10 |
