# Playbook: technical and content audit

Trigger: new client, a quarterly health check, a traffic drop that is
not yet diagnosed ([traffic drop](traffic-drop-diagnosis.md)), or before
a migration. Output: `seo-audit` ([template](../templates/seo-audit.md)).

Verified: 2026-12-14.

Inputs: `client-brief` (goals, markets, languages, conversion events the
client tracks), `access-checklist`, `measurement-plan`,
read access to Search Console and analytics, a full-site crawl, server
logs if obtainable, staging access if a build is planned.

## Steps

1. Confirm access and scope. Done when you hold Search Console (every
   property: domain, each language folder), analytics, CMS read access
   and a list of hosts. Missing access is a finding, not a blocker.
2. Pull the baseline from Search Console and analytics: 16 months of
   clicks and impressions, brand and non-brand split, top pages, device
   split, country split. Done when the scorecard in the template has
   no blank cells. See [reports](../frameworks/search-console-reports.md).
3. Crawl twice (the web-developer or client runs your spec; you read the
   exports): as a plain HTTP fetch, and with JavaScript rendering
   on. Done when both exports are saved and you have compared URL
   counts, titles and link counts between them
   ([rendering](../frameworks/crawl-render-index.md)).
4. Reconcile the three counts: URLs found by crawl, URLs in the sitemap,
   URLs Google reports indexed. Done when every gap over 5 per cent
   [judgment] has an explanation or a finding.
5. Walk the indexing layer: robots rules, status codes, canonicals,
   redirects, noindex, sitemap hygiene, duplicates and parameters
   ([duplicates](../frameworks/duplicates-facets.md)). Done when each
   problem class has a count and three example URLs.
6. Check speed on real-user data per URL group, not on the homepage
   alone ([Core Web Vitals](../frameworks/core-web-vitals.md)). Done when
   each template (home, category, article, product, location) has a
   field-data status or "insufficient data".
7. Judge architecture: depth from home, orphan pages, link equity to
   money pages, navigation labels
   ([architecture](../frameworks/architecture-linking.md)).
   Done when the ten most valuable pages have their inlink counts and
   click depth.
8. Judge content against the results page: for the top 20 clusters,
   does the page type match what ranks
   ([intent](../frameworks/search-intent-serp.md))?
   Done when each mismatch is listed with the proposed fix.
9. Check structured data, titles, descriptions and media against
   [structured data](../frameworks/structured-data.md) and
   [titles](../frameworks/titles-media.md).
10. Check links and trust: referring-domain profile, spam signals,
    manual actions, brand mentions, author and about pages
    ([link quality](../frameworks/link-quality-spam.md),
    [trust](../frameworks/clusters-eeat.md)).
11. For multilingual or local sites, add the audits in
    [multilingual](multilingual-seo.md) and [local](local-seo.md).
12. Fill the Strands section: for each of SEO, GEO, AEO, AIO and SXO
    a rating, the checks run, what was not read and the report line
    ([GEO](../frameworks/geo-aeo-strategy.md),
    [AEO](../frameworks/answer-engine-optimisation.md),
    [AIO](../frameworks/ai-overviews-ai-mode.md),
    [SXO](../frameworks/search-experience-sxo.md)); tag every finding
    with its strand. Done when five rows exist and no finding is untagged.
13. Prioritise and write up (below). Done when the pre-handoff
    checklist passes ([checklist](../checklists/pre-handoff.md)).

## Prioritisation rule

Score each finding: impact (1 to 5) times confidence (1 to 5) divided
by effort in days, with impact judged by the share of organic clicks or
valuable URLs touched. Sort descending [judgment]. Then apply two
overrides: anything that blocks indexing of a revenue page goes first
whatever its score, and any fix with migration-level risk waits for the
[migration playbook](migration-protection.md) treatment.

## Decision points

- Tool severity labels are not priorities. A "high" warning on 40
  low-traffic URLs ranks below a "medium" one on the product template.
- If the crawler cannot reach more than 90 per cent of known URLs
  [judgment], stop and find out why (blocks, rate limits, logins) before
  reporting anything on completeness.
- A site under about 500 URLs does not have a crawl-budget problem; do
  not report one ([crawl](../frameworks/crawl-render-index.md)).

## Quality gate

Every finding has evidence, mechanism, fix, owner, effort and a stated
confidence. A senior reader can answer "what do we do first and why"
from the verdict section alone.

## Failure modes

- Reporting 300 warnings instead of 12 decisions. Detect: the verdict
  needs scrolling. Fix: group by cause and cut to causes.
- Auditing the homepage only. Detect: no template-level sampling.
- Trusting the crawler's view of a JavaScript site. Detect: rendered
  and raw crawls disagree on links or titles.
- Treating the sitemap as the truth. Detect: the sitemap lists
  redirected or noindexed URLs.

## Effort

Small site (under 500 URLs): 1 to 2 days. Mid-size (up to 20,000): 3 to
5 days. Larger or multi-language: 1 to 2 weeks [judgment].



## Settings read 2026-12-14

- Page indexing report: examples capped at 1,000 URLs; Source
  column tells what is yours to fix; "Crawled - currently not indexed" is
  not by itself a fault [S14000].
- Redirects: 301 or 308 strong, 302 or 307 weak; 10 hops followed
  [S14006].
- Robots file: 500 KiB, cached about 24 hours [S14009]; sitemap: 50,000
  URLs or 50 MB per file [S14010].
- Crawl Stats: for sites over about a thousand pages; each redirect hop
  counted as a request [S14017].
- AI eligibility: indexed, snippet-eligible, included in generative AI
  features [S14056].

## Advanced methods

1. Evidence table. Every finding has URL, tool, date, screenshot or
   export name, and a confidence label; no finding without evidence.
2. Root-cause grouping: findings from one template are one row.
3. Revenue weighting: each finding carries the clicks and conversions
   of the URLs it touches, from Search Console and analytics.
4. Two-reader review: a second automated reader (`quality-reviewer`)
   reads the top 10 findings
   with the evidence and tries to refute them.
5. Fix-owner map: config, template, content or platform, so the
   developer, writer and platform owner each get their own list.
6. Re-audit script: the checks that can be automated (status, canonical,
   robots, sitemap, titles) run again after fixes.

## More Choosing

- Brief: audit for a site on a builder. Report platform limits as
  such and rank fixes within them.
- Brief: client expects a 100-page PDF. Deliver a ranked list and an
  appendix; the list is the product.
- Brief: audit before a pitch. Outside-in only, with the limits stated.

## Choosing the audit depth

- Brief: new retained client. Full run, all steps, baseline first.
- Brief: pre-pitch or "second opinion". Outside-in assessment only
  ([assess-from-outside](assess-from-outside.md)); no access, so say
  what was not checked.
- Brief: traffic drop. Go to
  [traffic-drop-diagnosis](traffic-drop-diagnosis.md) first; a full
  audit hides the cause in noise.
- Brief: before a migration. Crawl, redirect inputs and log analysis;
  skip content review.
- Brief: quarterly check. Delta against the last audit; top 10
  issues only.
