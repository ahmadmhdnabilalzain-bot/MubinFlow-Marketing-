# Playbook: log analysis, read, run and choose

Verified: 2026-12-14. Companion to
[log-file analysis](../../playbooks/log-file-analysis.md); read that first.

## Read and run on 2026-12-14

- Google's common crawlers use a reverse DNS name of the form
  `crawl-...googlebot.com` or `geo-crawl-...geo.googlebot.com` and
  publish range files such as `common-crawlers.json`; check reverse
  DNS, then forward DNS back to the same address [S14047].
- OpenAI, Perplexity and others publish per-bot IP lists as JSON; match
  AI-bot hits against them, not against the user-agent string alone
  [S14050][S14052].
- Run here on a synthetic log of 3,000 lines (invented, with five path
  templates and four user agents): an awk one-liner that splits the
  request path at the first digit or `?` and counts Googlebot hits and
  4xx or 5xx errors per template gave `/products/` 135 hits with 13
  errors, `/filter` 119 with 8 and `/search` 106 with 8. The point is
  the method: filter and search paths drew about a fifth of the hits
  with no money value.

## Advanced methods

1. Template table. Map every URL to a template with a regex and
   report hits, unique URLs, status mix and bytes per template per
   week; the ratio of hits to indexable URLs shows waste.
2. Recrawl lag. For URLs changed on a known date, count days to the
   first Googlebot hit; lag above two weeks on money pages is a
   discovery or capacity fault.
3. Orphan detection: URLs that bots fetch but the link crawl never
   finds, and URLs in the sitemap with zero bot hits in 30 days.
4. Status spike detector: alert when 5xx or 429 for bots exceeds 2 per
   cent in an hour; crawl capacity falls on these [S14019].
5. Bot-class split: search, user-fetch, training, ads and unknown, each
   verified; report shares as ranges.
6. Privacy handling: strip or hash personal data in log exports before
   sharing; keep only bot lines.

## Choosing

- Brief: 3,000-page shop with Discovered-not-indexed in the report. Log
  read by template, then facet rules.
- Brief: 200-page site. Skip logs; use Search Console and a crawl.
- Brief: pre-migration. Take 30 days of logs as the baseline for hit
  counts per template.
- Brief: AI crawler question. Verify with the vendor IP lists, then
  decide by the access memo.
- Brief: no log access (hosted builder). Use Crawl Stats and say so.

