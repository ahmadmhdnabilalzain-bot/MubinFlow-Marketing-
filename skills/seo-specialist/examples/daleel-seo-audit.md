# Technical and content SEO audit (`seo-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `client-brief` v1, `access-checklist` v1, `measurement-plan` v1
- Sign-off: `performance-lead`, 2026-12-08

## Scope and context
- Hosts: `daleelhome.example`
- Platform: WordPress
- Languages: English; partial Arabic
- Sections: Abu Dhabi pages; Al Ain pages; blog
- Data used: Search Console; from 2025-08-01 to 2026-11-30
- Data used: GA4; from 2025-12-01 to 2026-11-30
- Data used: crawl, raw and rendered; from 2026-12-03 to 2026-12-03
- Not seen: server logs; staging site
- Why not seen: the host has not shared logs or a staging login yet

## Verdict
- Indexing: amber; 1,180 URLs crawled, 640 in the sitemap, 410 indexed,
  310 of them parameter duplicates.
- Rendering and speed: amber; service pages LCP 3.4 s at the 75th
  percentile on mobile.
- Architecture: red; the AC servicing page has 4 inlinks and sits 3
  clicks deep.
- Content and intent: amber; pages match intent but run about 200 words
  and Arabic pages copy the English text.
- Links and trust: green; 96 referring domains, no manual action,
  reviews 4.6 (540) in Abu Dhabi and 4.1 (73) in Al Ain.
- Biggest constraint: money pages starved of internal links, not a lack
  of authority.

## Baseline
| Measure | Last 3 months | Last 12 months | Source report |
|---------|---------------|----------------|---------------|
| Organic clicks | 6,400 | 21,300 | Search Console |
| Impressions | 310,000 | 1,050,000 | Search Console |
| Non-brand share | 33% | 31% | Search Console |
| Indexed pages | 410 | 410 | Page indexing |
| Organic conversions | Not known: add call tracking | Not known: same | GA4 |

## Findings
| Id | Strand | Finding | URLs affected | Share of site | Priority |
|----|--------|---------|---------------|---------------|----------|
| F-01 | SEO | Parameter URLs indexed | 310 | 26% | 9.0 |
| F-02 | SEO | Money pages lack inlinks | 12 | 1% | 8.0 |
| F-03 | SXO | City pages are near clones | 2 | 0.2% | 5.0 |
| F-04 | AEO | Arabic pages copy English | 38 | 3% | 4.0 |

| Id | Fix | Owner | Effort |
|----|-----|-------|--------|
| F-01 | Canonicals, then disallow | `web-developer` | 8 h |
| F-02 | Menu entry, 14 links | `web-developer` | 4 h |
| F-03 | One real page per city | `copywriter` | 16 h |
| F-04 | Native Arabic copy | `copywriter` | 40 h |

| Id | Effect | Confidence |
|----|--------|------------|
| F-01 | Cleaner index in 4 to 8 weeks `[judgment]` | high |
| F-02 | More impressions in 6 to 10 weeks `[judgment]` | medium |
| F-03 | No effect claimed; removes doorway risk | medium |
| F-04 | Arabic clicks in 3 to 6 months `[judgment]` | medium |

- F-01 evidence: `/ac-servicing/?area=abu-dhabi`, `/plumbing/?service=leak`,
  `/?area=al-ain`; 190 URLs "Duplicate without user-selected canonical".
- F-02 evidence: `/ac-servicing/` 4 inlinks, `/ac-repair/` 6,
  `/plumbing/` 5, from the rendered crawl inlinks field.
- F-03 evidence: `/abu-dhabi/ac-servicing/`, `/al-ain/ac-servicing/`;
  92 per cent of text shared.
- F-04 evidence: `/ar/ac-servicing/`, `/ar/plumbing/`, `/ar/`; titles in
  English on Arabic pages.

## Strands
| Strand | Rating | Checks run | Not read | Report line |
|--------|--------|------------|----------|-------------|
| SEO | amber | Index, crawl, links | Server logs | Clicks, indexed |
| GEO | amber | Assistant crawler rules | No prompt run | Mentions, range |
| AEO | amber | Answer blocks, 6 guides | Snippet history | Answer pages |
| AIO | amber | 5 head terms, one look | Search Console AI | AI clicks |
| SXO | red | City pages on a phone | Field data | Taps per visit |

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
- Crawl user agent: Googlebot smartphone
- Crawl rendering mode: both
- Crawl limits: depth 10; 2,000 URLs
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
