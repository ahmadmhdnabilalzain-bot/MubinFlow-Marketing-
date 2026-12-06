# Organic search ranking and traffic report (`ranking-report`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2026-12-03
- Author: `seo-specialist`
- Status: released
- Built from: `optimisation-plan` v4, `measurement-plan` v2
- Sign-off: `performance-lead`, 2026-12-03
- Release: Arjun, 2026-12-04, level 1

Example of the [template](../templates/ranking-report.md), November 2026.
All figures illustrative. Site `tharwaadvisory.example`, English.

## Headline

- Non-brand organic clicks 410, up 24 per cent on October and up 61 per
  cent on November 2025.
- Qualified leads from organic: 4 (target path: 25 qualified leads a
  month across all channels; organic contributes a share).
- Driver: the corporate tax registration guide, published 3 November and
  checked by Hessa on 2 November, reached 130 clicks.
- Risk: the November 2026 core update finished on 24 November. Two money
  pages lost positions; cause not established yet. [S33]
- Decision for the client: approve one new guide per month with Hessa
  as reviewer.

## Scorecard (illustrative)

Non-brand clicks 410 (Oct 331; Nov 2025 255); impressions 21,300;
indexed valid pages 41 of 44 mapped; Core Web Vitals pass for all URL
groups; referring domains won 2; organic conversions 11 enquiries
(4 qualified).

## What changed and why

- Clicks +24 per cent: the new guide (130 clicks) and title changes on
  three service pages shipped on 12 October, read after four weeks.
  Evidence: query and page split in Search Console.
- "VAT registration uae" fell from position 6 to 9 on 14 and 15
  November, during the core update rollout (10 to 24 November). [S33]
  Per Google's advice we wait until a week after the rollout ends
  before analysing, then compare with the week before it began. [S32]
  Cause not established.
- Impressions up 31 per cent while CTR fell from 2.4 to 2.0 per cent:
  more impressions on informational queries where an answer box
  appears ([zero-click](../frameworks/zero-click-ai.md)).

## Work shipped and early read

- CS-01 titles on three service pages (12 October): non-brand clicks to
  the group +18 per cent against a seasonal forecast; read as "positive,
  not yet conclusive" because the control group is only four pages.
- Guide with dated rules and a "last reviewed 2 November 2026" line.

## Rankings

Tracked 40 terms (UAE, mobile, Dubai). Top 3: 6 terms (5 last month);
top 10: 19 (17). Lost: "vat registration uae" (6 to 9). Local pack:
not applicable beyond the office profile (one listing, 38 reviews,
4.8).

## Links and mentions

Won: a free zone newsletter feature (nofollow); a trade association
member listing (follow). Outreach: one data piece offered to two
publications; no reply yet. No manual action in Search Console.

## Method note

Search Console (domain property, final data), GA4 key events defined in
the `client-brief`, rank tracker set to UAE, mobile, Dubai, English.
Brand regex unchanged since March. Report passes
[pre-handoff](../checklists/pre-handoff.md).

## Open items
| Item | Owner | Due |
|------|-------|-----|
| 3 thin FAQ pages not indexed; merge | web-developer | 2026-12-20 |
| "vat registration uae" 6 to 9: cause | seo-specialist | 2026-12-15 |
| Client approval: one guide a month | Hessa | 2026-12-10 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `seo-specialist` | Analyse the two lost positions | 2026-12-08 |
| `copywriter` | Tax deadlines guide, rules dated | 2026-12-18 |
| `web-developer` | Merge three thin pages, 301s | 2026-12-20 |
