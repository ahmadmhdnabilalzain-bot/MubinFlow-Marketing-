# Keyword clusters mapped to pages (`keyword-map`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `research-dossier` v1, `marketing-strategy` v1,
  `client-brief` v1, then exports kw-en-2026-12-03.csv, kw-ar-2026-12-03.csv
- Sign-off: `performance-lead`, 2026-12-08

## Scope and method
- Market and languages: Dubai, UAE; English and Arabic, researched
  separately.
- Data sources: keyword tool export 2026-12-03 (volumes illustrative,
  not from a live export); Search Console queries to 2026-11-30.
- Clustering rule: two phrases share a cluster when at least 4 of the
  top 10 results match.
- Excluded: injectables brand terms and outcome phrases, which need the
  regulator's approval before any claim page; routed to Dr Reem.

## Clusters
| Id | Head term | Language | Intent | Volume |
|----|-----------|----------|--------|--------|
| C1 | laser hair removal dubai | English | local | 2,400 |
| C2 | إزالة الشعر بالليزر في دبي | Arabic | local | 1,100 |
| C3 | acne treatment dubai | English | commercial | 1,500 |
| C4 | pigmentation treatment dubai | English | commercial | 1,300 |
| C5 | how many laser sessions | English | informational | 3,900 |
| C6 | sahaab clinic | Both | navigational | 220 |

- Variants C1: laser hair removal jumeirah; laser hair removal price.
- Variants C2: ازالة الشعر بالليزر دبي (the same, without hamza on the
  alef); ليزر ازالة الشعر جميرا (hair-removal laser, Jumeirah).
- Variants C3: acne scar treatment dubai.
- Variants C4: melasma treatment dubai.
- Variants C5: causes of pigmentation; does laser hair removal hurt.
- Variants C6: سحاب (the brand name in Arabic script, with its gloss).

| Id | Value | Difficulty | Target URL | Action |
|----|-------|------------|------------|--------|
| C1 | 5 | tool score 38 | /en/laser-hair-removal/ | optimise |
| C2 | 5 | tool score 24 | /ar/laser-hair-removal/ | create |
| C3 | 4 | tool score 41 | /en/acne-treatment/ | optimise |
| C4 | 4 | tool score 35 | /en/pigmentation/ | create |
| C5 | 2 | tool score 30 | three guides | create |
| C6 | 3 | not applicable | home page | leave |

| Id | Results page | Position now | Trend |
|----|--------------|--------------|-------|
| C1 | map pack, six clinic pages | 14 | flat |
| C2 | map pack, directories | none | up |
| C3 | service pages, two guides | 22 | flat |
| C4 | service pages, a video | none | up |
| C5 | guides, an answer box | none | flat |
| C6 | brand results | 1 | up |

## Cannibalisation
| URL A | URL B | Winner | Action |
|-------|-------|--------|--------|
| /en/services/ | /en/laser-hair-removal/ | the service page | Retitle hub |

## Not pursued
| Cluster or term | Reason |
|-----------------|--------|
| dermatologist near me | Handled by the Business Profile, not a page |
| prescription product terms | No compliant content |
| booking-form phrases | No volume |

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Regulator approval for claim pages | Faisal, operations manager | 2026-12-20 |
| Arabic brand spelling confirmed | Faisal, operations manager | 2026-12-15 |
| Doctor check of every page | Dr Reem, medical director | before publishing |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `copywriter` | Briefs B-01 to B-04: C2, C4, two C5 guides | 2026-12-20 |
| `ppc-specialist` | Skip C6 bids; compare C1, C2 ads with rank | 2026-12-22 |
| `marketing-strategist` | Use C1 to C4 demand in the strategy | 2026-12-15 |
