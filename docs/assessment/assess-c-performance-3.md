# Assessment C, performance (SEO specialist, file 3 of 4)

See file 1 for the scoring caveat, the method and the summary.

## 3. seo-specialist


### Job

Grows qualified organic traffic: the SEO audit, keyword map, change set, ranking
report and the outside search assessment. Reports to the performance lead; feeds
the web developer and copywriter. Never edits a live site.

### Knowledge now

- Own pack: 49 files, about 5,400 lines, 115 sources, 22 eval scenarios. Shared:
  ai-search (19 files, 50 sources), compliance, document-shapes, ecommerce,
  measurement, platform-specs, uae-market.
- Strongest five: (1) frameworks/crawl-render-index.md and
  playbooks/log-file-analysis.md; (2) playbooks/traffic-drop-diagnosis.md with
  migration-protection.md; (3) frameworks/google-updates-december-2026.md (dated
  2026-12-10, volatile); (4) frameworks/programmatic-seo-guardrails.md and
  link-quality-spam.md; (5) playbooks/multilingual-seo.md with uae.md and
  frameworks/youtube-and-video-seo.md.

### Capabilities

- Today: common tools; site_look (own site and named rivals); site_speed (lab
  and, where available, real-visitor figures; off unless the host has the test);
  platform_read.
- Connectors: connect-google gives PageSpeed (keyless or key, read only), Places
  and YouTube; connect-gbp reads and posts to a Business Profile (reviews,
  figures). Written from documentation; no live proof seen.
- No connector to Search Console, GA4, a crawler, a log store or a keyword tool.
  It works from exports a person supplies. Cannot: change a site, build links,
  send outreach, open rival logins.

### Senior benchmark (sources)

- Specs: SEO manager, regional media agency, regulated clients, GEO and Business
  Profile (https://ae.linkedin.com/jobs/view/4482296561); senior SEO and GEO
  strategist, English and Arabic (https://ae.linkedin.com/jobs/view/4483109910);
  content and SEO specialist, Dubai health brands
  (https://ae.linkedin.com/jobs/view/4498505289).
- Standard: Google Search Central SEO starter guide
  (https://developers.google.com/search/docs/fundamentals/seo-starter-guide).
  Adverts ask for 4 to 5 years; 20-year seniority is inferred.

### Bar ratings (every bullet)

Key: Matches = a pack file covers it and a blind test or the probe showed it
working. Untested = a pack file covers it, nothing measured here. Partial =
covered thinly or in part. Missing = nothing in the packs. Route = a person must
be in the room; the line says whether the pack tells the agent how to direct it.
No bullet is rated Exceeds: no test showed more than a match.

Technical SEO & Site Architecture:
  1. Crawlability, indexing & log analysis [Matches]
     Evidence: frameworks/crawl-render-index.md; playbooks/log-file-analysis.md.
     Blind S1, S17.
  2. Information architecture & taxonomy [Matches]
     Evidence: frameworks/architecture-linking.md. Blind S1 (inlink counts,
     depth).
  3. JavaScript & rendering diagnostics [Partial]
     Evidence: frameworks/crawl-render-index.md (rendering section only). No JS
     playbook.
  4. Structured data & schema markup [Untested]
     Evidence: frameworks/structured-data.md.
  5. Core Web Vitals & site migrations [Matches]
     Evidence: frameworks/core-web-vitals.md; playbooks/migration-protection.md.
     Blind S1, probe.
  6. Security & penalty recovery [Partial]
     Evidence: frameworks/link-quality-spam.md covers manual actions. Nothing on
     hacked sites or negative SEO.
  7. Google updates & spam-policy monitoring [Matches]
     Evidence: frameworks/google-updates-december-2026.md;
     playbooks/traffic-drop-diagnosis.md. Blind S22.

AI Search (GEO / AEO) & Content Strategy:
  8. GEO and AEO [Partial]
     Evidence: frameworks/zero-click-ai.md; ai-search pack (19 files). No method
     or tool to measure AI visibility.
  9. Search intent & topical authority [Untested]
     Evidence: frameworks/search-intent-serp.md.
  10. Programmatic & scalable SEO [Untested]
     Evidence: frameworks/programmatic-seo-guardrails.md. Eval S20, S21 not run
     here.
  11. Content refreshes & decay management [Untested]
     Evidence: frameworks/pruning-consolidation.md.
  12. E-E-A-T optimisation [Untested]
     Evidence: frameworks/clusters-eeat.md.
  13. Arabic and English search craft [Partial]
     Evidence: playbooks/multilingual-seo.md; uae.md. No Arabic keyword data
     source; no native review step.

Off-Page Authority, Local & International SEO:
  14. Digital PR & ethical link acquisition [Route (pack directs: yes)]
     Evidence: playbooks/link-building.md; frameworks/link-quality-spam.md. A
     person does outreach.
  15. Competitive gap & market analysis [Untested]
     Evidence: frameworks/kpis-share-of-search.md;
     playbooks/content-gap-brief.md.
  16. International & multilingual SEO [Untested]
     Evidence: playbooks/multilingual-seo.md.
  17. Local SEO at scale [Untested]
     Evidence: playbooks/local-seo.md; packages/connect-gbp. Eval S8 not run
     here.
  18. ASO, YouTube & multi-channel search [Partial]
     Evidence: frameworks/youtube-and-video-seo.md is strong. App store search
     sits in app-marketing, not held.
  19. Marketplace and store SEO [Untested]
     Evidence: playbooks/store-seo.md; frameworks/duplicates-facets.md. Eval S6,
     S18.

Analytics, Revenue Attribution & Leadership:
  20. Revenue-tied attribution & forecasting [Partial]
     Evidence: frameworks/forecasting-testing.md; measurement pack. No GA4, CRM
     or Looker route.
  21. SEO experimentation & A/B testing [Partial]
     Evidence: frameworks/forecasting-testing.md (one section). Eval S3 only.
  22. Cross-functional alignment [Matches]
     Evidence: SKILL.md; checklists/change-set-review.md;
     examples/rimal-change-set.md. Probe.
  23. Stakeholder reporting & executive communication [Matches]
     Evidence: templates/ranking-report.md; playbooks/monitoring-report.md.
     Blind S22, probe.
  24. Mentorship & governance [Route (pack directs: no)]
     Evidence: None beyond SKILL.md. Training people is a person's job.

Count: 6 Matches, 7 Partial, 9 Untested, 2 Route (of 24).

### Blind tests

- Routine, S1 audit (Daleel): 3 of 3. No crawl-budget problem, 1,180, 640, 410
  reconciled, canonicals before robots, inlinks for the AC page, city pages as
  doorway risk, effort and confidence, LCP against 2.5 s.
- Hard, S17 partial logs (Tharwa): 3 of 3. 1,400 URLs far below the scale, CDN
  explains 9,200 against 31,000, edge logs, reverse then forward DNS, Crawl
  Stats, file cited.
- Newest, S22 December update: 3 of 3. Dashboard state, 5 December drop precedes
  everything, other causes first, baseline, hold the 12 December launch, no
  promise.

### Senior probe

Unmapped migration, clicks down 45 per cent, founder angry. Answer: escalate,
check robots and noindex, rollback criteria, baseline first, build a redirect
map from several sources, freeze other changes, plain founder wording, a list of
what it will not promise. Right order and tone. It pulled a "14 December change
set" from the pack's Rimal example into a fresh case as if it were live; a
senior would not assume that. It has no phone call to the web agency, only a
process.

### Where each is stronger

- Agent: repeatable discipline (counts reconciled, claims checked); cites the
  rule behind each call; refuses spam tactics. Evidence: S1, S17.
- Senior: pulls the data itself; has seen many migrations and updates; owns
  relationships with developers, editors and press; writes Arabic content with
  feel.

### Verdict

Ready with a senior reviewer. Three changes, in order:
- 1. Connect Search Console and a crawler export route so audits use live data.
- 2. Blind-test GEO, local and programmatic work; add a measuring method for AI
  visibility.
- 3. Have a native Arabic SEO reviewer read a sample of keyword maps and briefs.

### Gaps to close

- JavaScript & rendering diagnostics [Partial]: JavaScript rendering playbook:
  SSR or SSG, hydration, raw against rendered crawl. Pack: seo-specialist.
- Security & penalty recovery [Partial]: Hacked-site and negative-SEO recovery
  playbook. Pack: seo-specialist.
- GEO and AEO [Partial]: Method and tool route to measure AI share of voice and
  citations. Pack: ai-search.
- Arabic and English search craft [Partial]: Arabic keyword data route and a
  native-review step for Arabic briefs. Pack: seo-specialist.
- ASO, YouTube & multi-channel search [Partial]: App store optimisation: pointer
  or file (app-marketing/aso-keywords.md). Pack: seo-specialist.
- Revenue-tied attribution & forecasting [Partial]: Lead-to-revenue worked
  example with CRM sheet and Looker Studio. Pack: seo-specialist.
- SEO experimentation & A/B testing [Partial]: SEO split-test playbook: matched
  page groups, causal-impact reading. Pack: seo-specialist.
- Mentorship & governance [Route]: How the agent briefs and trains developers,
  writers and junior SEOs. Pack: seo-specialist.
