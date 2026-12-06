# Technical and content SEO audit (`seo-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `seo-specialist`
- Status: signed off
- Built from: `client-brief` v1, `access-checklist` v1, `measurement-plan` v1
- Sign-off: `performance-lead`, 2026-12-08

Example of the [template](../templates/seo-audit.md) (summary).
Figures are invented for the example. Site: `daleelhome.example`
(WordPress, English with partial Arabic). Date 2026-12-06.

## Header

Scope: whole site, two cities (Abu Dhabi, Al Ain), English and Arabic.
Data: Search Console 16 months, GA4 12 months, a raw and a rendered
crawl of 1,180 URLs. Not available: server logs; staging.

## Verdict

- Indexing: amber. 1,180 crawled URLs, 640 in the sitemap, 410
  indexed. 310 are parameter URLs from the quote form and filters.
- Rendering and speed: amber. Service pages LCP 3.4 s at the 75th
  percentile on mobile; CLS good.
- Architecture: red. The AC servicing page has 4 inlinks and sits at
  depth 3; city pages are reachable only from the footer.
- Content and intent: amber. Pages match the intent, but each is about
  200 words and Arabic pages are copies of English text.
- Links and trust: green. 96 referring domains, mostly directories; no
  manual action. Reviews are strong in Abu Dhabi (540) and weak in
  Al Ain (73).
- Biggest constraint: starving of the money pages by architecture, not
  link authority.

## Baseline

Organic clicks last 3 months: 6,400; non-brand 2,100 (33 per cent);
organic leads (calls and WhatsApp clicks) tracked from September only;
indexed 410.

## Findings (selected)

### F-01 Parameter URLs indexed
- Evidence: 310 URLs with `?service=` and `?area=`; samples A, B, C;
  28 per cent of indexed pages. Status "Duplicate without
  user-selected canonical" for 190 of them.
- Why: duplicates dilute links and slow discovery of real pages.
- Fix: self-canonical on clean URLs; disallow the parameters in
  robots.txt after canonicals are cleaned; remove them from internal
  links ([facets](../frameworks/duplicates-facets.md)).
- Owner and effort: web-developer, 1 day. Effect: cleaner index within
  4 to 8 weeks; no traffic claim; confidence high [judgment].

### F-02 Money pages lack internal links
- Evidence: inlink counts for AC servicing (4), AC repair (6), plumbing
  (5); the blog has 14 AC posts that link nowhere.
- Fix: main menu entry, contextual links from 14 posts, city blocks.
  Effort: 0.5 day. Effect: expected rise in impressions on AC clusters
  in 6 to 10 weeks, medium confidence [judgment].

### F-03 City pages are doorway-risk clones
- Evidence: Abu Dhabi and Al Ain AC pages share 92 per cent of text.
- Fix: one page per city with real differences (technicians, areas,
  response times, local reviews, prices); do not create further area
  pages without distinct content. [S26]
- Effort: 2 days with the copywriter.

### F-04 Arabic is a copy
- Evidence: Arabic pages without separate research; titles in English.
- Fix: Arabic keyword research and native copy
  ([multilingual](../playbooks/multilingual-seo.md)).

## Quick wins

Titles on five money pages; hours and phone on the Al Ain profile;
reply to the 11 unanswered Al Ain reviews; add the sitemap to
robots.txt.

## Not an issue

Missing meta keywords tag (not used by Google) [unverified];
"multiple H1" warnings
on three templates where only one H1 is visible.

The audit passes the [pre-handoff](../checklists/pre-handoff.md)
checklist.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Canonicals first, then robots disallow | web-developer | 2026-12-20 |
| Client decision: one Al Ain profile or two | Khalid | 2026-12-15 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | CS-01 (F-01, F-02) | 2026-12-22 |
| `copywriter` | City pages (CS-02) and Arabic copy (CS-03) | 2027-01-15 |
| `seo-specialist` | Re-audit | 2027-03-06 |
