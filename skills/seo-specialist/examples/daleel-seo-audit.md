# Technical and content SEO audit (`seo-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `client-brief` v1, `access-checklist` v1,
  `measurement-plan` v1, crawl exports daleel-raw.csv, daleel-js.csv
- Sign-off: `performance-lead`, 2026-12-08

## Scope and context
- Site and hosts: `daleelhome.example`, WordPress; English with partial
  Arabic; Abu Dhabi and Al Ain sections.
- Data used: Search Console 2025-08-01 to 2026-11-30; GA4 2025-12-01 to
  2026-11-30; two crawls of 1,180 URLs on 2026-12-03 (raw and rendered).
- Not seen: server logs and staging; the host has not shared them yet.

## Verdict
- Indexing: amber. 1,180 crawled URLs, 640 in the sitemap, 410 indexed;
  310 URLs are parameter duplicates.
- Rendering and speed: amber. Service pages LCP 3.4 s at the 75th
  percentile on mobile.
- Architecture: red. The AC servicing page has 4 inlinks, 3 clicks deep.
- Content and intent: amber. Pages match intent but run about 200 words;
  Arabic pages copy the English text.
- Links and trust: green. 96 referring domains, no manual action;
  reviews 4.6 (540) in Abu Dhabi, 4.1 (73) in Al Ain.
- Biggest constraint: money pages starved of internal links, not a lack
  of authority.

## Baseline
| Measure | Last 3 months | Last 12 months | Source report |
|---------|---------------|----------------|---------------|
| Organic clicks | 6,400 | 21,300 | Search Console |
| Impressions | 310,000 | 1,050,000 | Search Console |
| Non-brand share | 33% | 31% | Search Console |
| Indexed pages | 410 | 410 | Page indexing |
| Organic conversions | Not known: calls untracked | Not known | GA4 |

Organic conversions: call tracking starts after the `measurement-plan`
v2 events ship; until then use form submissions as a proxy.

## Findings
| Id | Finding | URLs affected | Share of site | Priority |
|----|---------|---------------|---------------|----------|
| F-01 | Parameter URLs indexed | 310 | 26% | 9.0 |
| F-02 | Money pages lack inlinks | 12 | 1% | 8.0 |
| F-03 | City pages are near clones | 2 | 0.2% | 5.0 |
| F-04 | Arabic pages copy English | 38 | 3% | 4.0 |

| Id | Fix | Owner | Effort | Effect | Confidence |
|----|-----|-------|--------|--------|------------|
| F-01 | Canonicals, disallow | web-developer | 8 h | Index, 4-8 wk | high |
| F-02 | Menu entry, 14 links | web-developer | 4 h | Reach, 6-10 wk | medium |
| F-03 | One real page per city | copywriter | 16 h | Not claimed | medium |
| F-04 | Native Arabic copy | copywriter | 40 h | Clicks, 3-6 mo | medium |

Evidence: F-01 has 190 URLs marked "Duplicate without user-selected
canonical"; F-02 uses inlink counts from the crawl (AC servicing 4, AC
repair 6, plumbing 5); F-03 shares 92 per cent of its text; F-04 titles
are English on Arabic pages. Effects are ranges `[judgment]`.

## Quick wins
| Page | Exact edit | Effort |
|------|------------|--------|
| AC servicing | New title and H1 per keyword map | 0.5 h |
| Robots file | Add the sitemap line | 0.1 h |
| Al Ain profile | Reply to 11 unanswered reviews | 1 h |

## Not an issue
| Item flagged | Checked how | Why rejected |
|--------------|-------------|--------------|
| Missing meta keywords tag | Crawl field | Not used by Google [unverified] |
| Multiple H1 on 3 templates | Rendered DOM | Only one is visible |

## Appendix
- Crawl settings: Googlebot smartphone agent; raw and rendered; depth 10.
- Exports saved: daleel-raw.csv and daleel-js.csv, 2026-12-03.
- Sources cited: S10, S26, S38, S40.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Canonicals before robots disallow | `web-developer` | 2026-12-20 |
| One Al Ain profile or two | Khalid, owner | 2026-12-15 |
| Server logs not yet shared | `operations-manager` | 2026-12-15 |
| Re-audit | `seo-specialist` | 2027-03-06 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Apply CS-01 (F-01, F-02) | 2026-12-22 |
| `copywriter` | City pages and Arabic copy, briefs B-01 to B-03 | 2027-01-15 |
