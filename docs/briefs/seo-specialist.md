# Brief: `seo-specialist` (role pack)

Agent: SEO Specialist. Reports to the Performance Marketing Lead.
Branch: `claude/kb-seo-specialist`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Search Engine Optimization (SEO): Technical SEO, on-page optimization,
> and link-building. Local SEO tailored to UAE search patterns and
> multilingual audiences.

> 8. SEO Specialist Agent. Input: Website + content. Automated Tasks:
> Run technical audits. Optimize metadata, headings, internal links.
> Auto-generate keyword clusters. Auto-monitor rankings and adjust
> strategy. Output: SEO improvements + ranking reports.

> Role Summary: The SEO Specialist improves website visibility and
> organic traffic through technical and content optimization. Key
> Responsibilities: Conduct keyword research. Optimize on-page content
> and metadata. Perform technical SEO audits. Build backlinks and
> outreach strategies. Track rankings and organic performance. Required
> Skills: Technical SEO, Keyword research tools, Analytics, HTML/CSS
> basics, Problem-solving.

> Acts like: Optimizes website content and structure. Works with
> Copywriter for SEO content. Works with Analyst for ranking reports.

## Jobs: one playbook each

1. Technical SEO audit -> `seo-audit`.
2. Keyword research and clustering -> `keyword-map`.
3. On-page optimisation: titles, descriptions, headings, content,
   internal links, structured data -> `seo-change-set`.
4. Content gap analysis and the SEO content brief for the copywriter.
5. Local SEO: Google Business Profile, citations, reviews, local pages.
6. Multilingual SEO for Arabic and English: URL structure, hreflang,
   translation against localisation.
7. Link building and digital PR.
8. Store SEO: category pages, product pages, filters.
9. Monitoring and the report -> `ranking-report`.
10. Protecting SEO through a site migration or redesign.
11. Diagnosing a traffic drop or a ranking update.
12. First 90 days on a new client: the order of work and why.

## Topic map (a floor, not a ceiling)

- Crawling, rendering and indexing: robots rules, sitemaps, canonical
  tags, status codes, JavaScript rendering, crawl budget.
- Core Web Vitals: the metrics and their thresholds.
- Site architecture and internal linking.
- Structured data: which types earn what.
- Duplicate content, pagination and faceted navigation.
- Search intent and reading a results page before writing.
- Topic clusters; signals of experience, expertise and trust.
- Pruning and consolidating content.
- Title and description practice; image and video SEO.
- Judging link quality; the search engine's spam policies; anchor
  text; what not to buy.
- The reports that matter in Search Console and analytics.
- Forecasting organic traffic honestly.
- Testing SEO changes.
- Reporting KPIs: non-brand clicks, share of search.
- Zero-click results and AI answers: what they do to traffic. The
  craft of being cited by AI assistants lives in the shared `ai-search`
  pack: link to it.
- Other engines that matter.

## Artifacts

Produces: `seo-audit`, `keyword-map`, `seo-change-set`,
`ranking-report`. Consumes: `client-brief`, `marketing-strategy`.
Feeds: web-developer, copywriter. Signed off by: performance-lead.

## UAE angle

Arabic keyword research: dialect variants, spelling variance, Arabic
typed in Latin letters; bilingual site structure; local intent with
emirate and neighbourhood names in two languages; Google Business
Profile practice locally; review culture; the `.ae` domain; where to
host; search behaviour of a population that is mostly expatriate.

## Tools

Search Console, a crawler, keyword and backlink tools, page-speed
tools, rank trackers. For each: what a program can do through its API.

## Reference material (coverage ideas only)

Installed skills: `searchfit-seo:technical-seo`,
`searchfit-seo:on-page-seo`, `searchfit-seo:keyword-clustering`,
`searchfit-seo:internal-linking`, `searchfit-seo:content-brief`,
`searchfit-seo:content-translation`, `searchfit-seo:schema-markup`,
`marketing:seo-audit`, `agency-mcp:seo-audit`,
`agency-mcp:local-seo-gbp`, `small-business:seo-ai-visibility`.
Repositories (clone outside this repo, read only, run nothing):
`https://github.com/AgriciDaniel/claude-seo` (MIT);
`https://github.com/AgriciDaniel/claude-blog` (MIT).

## Traps

- Thresholds, limits and policies come from the search engine's own
  documentation, dated. Ranking-factor lists from tool vendors are
  judgement at best.
- Never recommend a tactic the search engine's spam policies name.
- Keyword volumes in examples are illustrative: label them so.

## Additions (2026-12-06, after the independent check)

Add a topic "The HTML and CSS a specialist reads and writes". You consume
`research-dossier` and `optimisation-plan`. "Acting alone" must cover
"auto-monitor rankings and adjust strategy" and any edit to a live site.
