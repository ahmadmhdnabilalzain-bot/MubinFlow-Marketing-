# Coverage: seo-specialist against the senior SEO bar

Bar: `docs/direction/2026-12-10-owner-direction-58.md`, the "Senior SEO
Expert" file. Brief: `docs/briefs/senior-bar-build.md`, unit BB2. Bullets
follow the bar's order. Files are under `skills/seo-specialist/`; evals
under `evals/seo-specialist/` (`scenarios-bar.md`, `rubric-bar.md`,
`questions-bar.md`; existing items are in `scenarios.md`). Statuses:
Matches, Partial, Missing, Route.

## Technical SEO and site architecture

### 1. Crawlability, indexing and log analysis
Before: Matches. Files: frameworks/crawl-render-index.md,
playbooks/log-file-analysis.md, playbooks/seo-audit-run.md,
frameworks/duplicates-facets.md, tools.md.
After: Matches. Files: same, plus tools.md section on how the agent gets crawler
and log results (a person runs Screaming Frog and the log export from the
agent's spec).
Evals: existing scenarios 1, 17; new scenario 37, Q35.

### 2. Information architecture and taxonomy
Before: Matches. Files: frameworks/architecture-linking.md,
frameworks/duplicates-facets.md, playbooks/store-seo.md.
After: Matches. Files: same; wireframe and navigation input added in
playbooks/cross-functional-alignment.md.
Evals: existing scenarios 1, 6; new scenario 34.

### 3. JavaScript and rendering diagnostics
Before: Partial. Files: frameworks/crawl-render-index.md (14 lines: raw versus
rendered, dynamic rendering).
After: Matches. Files: playbooks/javascript-rendering-diagnostics.md (modes,
diff method, traps, tickets).
Evals: scenario 23, Q1, Q2, Q3.

### 4. Structured data and schema markup
Before: Partial. Files: frameworks/structured-data.md (types and rules; no
linked graph, identifiers, entities, Arabic, bulk testing).
After: Matches. Files: frameworks/structured-data-entity-graph.md (@id, @graph,
entity inventory, extraction tests, dates, Arabic).
Evals: scenario 24, Q4, Q5, Q6.

### 5. Core Web Vitals and site migrations
Before: Matches. Files: frameworks/core-web-vitals.md,
playbooks/migration-protection.md, checklists/change-set-review.md.
After: Matches. Files: same; speed budgets before design added in
playbooks/cross-functional-alignment.md.
Evals: existing scenarios 1, 7; new scenario 34.

### 6. Security and penalty recovery
Before: Partial. Files: playbooks/traffic-drop-diagnosis.md and
frameworks/link-quality-spam.md (detect a manual action; disavow); no recovery,
hack or negative-SEO method.
After: Matches. Files: playbooks/penalty-security-recovery.md (manual actions,
reconsideration, hacked sites, spam attacks).
Evals: scenario 25, Q7, Q8, Q9, Q10, Q11.

## AI search and content strategy

### 7. GEO and AEO
Before: Partial. Files: frameworks/zero-click-ai.md (evidence and effects;
defers tactics to ai-search); ai-search pack.
After: Matches. Files: frameworks/geo-aeo-strategy.md (position, method, cause
tree, AEO formats, tools route); ai-search stays the shared detail.
Evals: scenario 26, Q12, Q13, Q14.

### 8. Search intent and topical authority
Before: Matches. Files: frameworks/search-intent-serp.md,
frameworks/clusters-eeat.md, playbooks/keyword-research.md,
playbooks/content-gap-brief.md.
After: Matches. Files: same.
Evals: existing scenarios 2, 8.

### 9. Programmatic and scalable SEO
Before: Matches. Files: frameworks/programmatic-seo-guardrails.md.
After: Matches. Files: same.
Evals: existing scenarios 20, 21.

### 10. Content refreshes and decay management
Before: Partial. Files: frameworks/pruning-consolidation.md (prune, merge); a
line on decay in playbooks/content-gap-brief.md; no detection or refresh method.
After: Matches. Files: playbooks/content-refresh-decay.md (detection, triage,
refresh, cadence, measurement).
Evals: scenario 27, Q15, Q16.

### 11. E-E-A-T optimisation
Before: Matches. Files: frameworks/clusters-eeat.md (who, how, why; YMYL;
dates), frameworks/titles-media.md.
After: Matches. Files: same; primary-research asset in
playbooks/digital-pr-data-studies.md.
Evals: existing scenario 21; new scenarios 27, 28.

## Off-page, local and international

### 12. Digital PR and ethical link acquisition
Before: Partial. Files: playbooks/link-building.md (steps),
frameworks/link-quality-spam.md; no study design, media list or measurement
depth.
After: Matches. Files: playbooks/digital-pr-data-studies.md (story test, study
design, media list, pitch, reclaim, measure).
Evals: scenario 28, Q17, Q18.

### 13. Competitive gap and market analysis
Before: Partial. Files: playbooks/content-gap-brief.md (content gaps),
frameworks/kpis-share-of-search.md; no link gap, teardown or rival selection.
After: Matches. Files: playbooks/competitive-gap-analysis.md (search rivals,
content, link and technical gaps, scoring).
Evals: scenario 29, Q19, Q20.

### 14. International and multilingual SEO
Before: Partial. Files: playbooks/multilingual-seo.md (Arabic and English,
hreflang); no multi-country Gulf layer.
After: Matches. Files: frameworks/gcc-multi-country-seo.md (country versus
language, structure, hreflang, keywords, routes).
Evals: scenario 30, Q21, Q22; existing scenarios 2, 8.

### 15. Local SEO at scale
Before: Partial. Files: playbooks/local-seo.md (single profile and service
area).
After: Matches. Files: playbooks/local-seo-multi-location.md (master list,
pages, profiles, API limits, reviews, suspension).
Evals: scenario 30, Q23, Q24.

### 16. ASO and multi-channel search
Before: Partial. Files: playbooks/store-seo.md (ecommerce),
frameworks/other-engines.md, frameworks/youtube-and-video-seo.md; app-marketing
pack.
After: Route. Files: frameworks/multi-channel-search-alignment.md owns the
alignment; craft stays in app-marketing, ecommerce, film and social roles.
Evals: scenario 31, Q25, Q26.

## Analytics, attribution and leadership

### 17. Revenue attribution and forecasting
Before: Partial. Files: frameworks/forecasting-testing.md,
frameworks/kpis-share-of-search.md; no CRM link, offline import or dashboard
spec.
After: Matches. Files: playbooks/revenue-attribution-forecast.md (events, CRM
source, offline import, dashboard spec, value per lead).
Evals: scenario 32, Q27, Q28, Q29.

### 18. SEO experimentation and split tests
Before: Partial. Files: frameworks/forecasting-testing.md (method choice); no
design by element.
After: Matches. Files: frameworks/seo-test-designs.md (rules, sample, design by
element, analysis, register).
Evals: scenario 33, Q30, Q31.

### 19. Cross-functional alignment
Before: Missing. Files: only escalation lines in SKILL.md and
templates/seo-change-set.md.
After: Matches. Files: playbooks/cross-functional-alignment.md (designer,
developer, writer, client; tickets, gates).
Evals: scenario 34, Q32.

### 20. Stakeholder reporting and executive communication
Before: Partial. Files: playbooks/monitoring-report.md (report steps and tone),
examples/tharwa-ranking-report.md.
After: Matches. Files: frameworks/executive-seo-communication.md (headline,
translation, asks, updates).
Evals: scenario 35, Q33; existing scenario 4.

### 21. Mentorship and governance
Before: Missing. Files: nothing on playbooks, training or review of others'
work.
After: Matches. Files: playbooks/governance-and-training.md (client playbook,
RACI, access, training by role, review method).
Evals: scenario 36, Q34.

## Added by the assessment (three bullets)

### 22. Google updates and spam-policy monitoring
Before: Partial. Files: frameworks/google-updates-december-2026.md (dated
note), playbooks/traffic-drop-diagnosis.md. After: Matches. Files:
playbooks/update-and-spam-watch.md. Evals: scenario 38, Q36.

### 23. Arabic and English search craft
Before: Partial. Files: playbooks/multilingual-seo.md, uae.md. After:
Matches. Files: frameworks/arabic-english-search-craft.md. Evals:
scenario 39, Q37.

### 24. Marketplace and store SEO
Before: Partial. Files: playbooks/store-seo.md, ecommerce pack. After:
Matches. Files: playbooks/marketplace-and-feed-seo.md. Evals: scenario
40, Q38.

## Totals

With the three added bullets: before Matches 6, Partial 16, Missing 2;
after Matches 23, Route 1.


Before: Matches 6, Partial 13, Missing 2, Route 0.
After: Matches 20, Partial 0, Missing 0, Route 1.

## Still open and why

Nothing is open for an outside blocker. Limits stated in the pack:
- Screaming Frog's own guide returned HTTP 403 to this network (source
  S140); its settings in `tools.md` are tagged [unverified].
- Schema.org's validator and Google's lazy-loading page were not read;
  the files tag the related lines [unverified]. The request-indexing
  quota in the content refresh playbook is also tagged [unverified].
- Rules for Saudi Arabia, Kuwait and other Gulf markets sit in other
  packs this agent does not hold; the pack routes them to counsel.
- Tools the agent cannot run (crawler, log analyser, Looker Studio, rank
  and link suites, Figma, CRM) are met by a route: a person works from
  the agent's written spec; `tools.md` says so for each.

## Shared-pack gaps

- ai-search: no named playbook for an AEO featured-snippet format test
  or for Arabic-dialect prompt sets; the SEO pack holds the method.
- measurement: no file on offline event import into GA4 from a CRM; the
  SEO pack holds it in `playbooks/revenue-attribution-forecast.md`.
- compliance: no file on crisis communication after a hack that exposes
  customer data beyond the data-protection file.
