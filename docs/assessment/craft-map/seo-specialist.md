# Craft map: seo-specialist

Unit M2 (4gt, 4gw). Packs read: `seo-specialist`, `ai-search`, `app-marketing`,
`compliance`, `document-shapes`, `ecommerce`, `google-data`, `measurement`,
`platform-specs`, `taste`, `uae-market`.

Topics: 80. Held: 60. Thin: 20. Missing: 0.

## Sources the map is built from

Google Search Central documentation tables of contents (crawling, indexing,
ranking, structured data, JavaScript SEO, Search Console); Google search quality
rater guidelines; Moz Beginner's Guide and Ahrefs, Semrush and Screaming Frog
academies; Search Engine Land and Search Engine Journal technical SEO guides;
schema.org documentation; web.dev Core Web Vitals; Fishkin and Enge The Art of
SEO; Bing Webmaster guidelines; Yandex and Baidu are out of scope (UAE only);
Princeton GEO and published AI-search studies; BrightLocal and Whitespark local
SEO studies; senior SEO and head-of-organic job descriptions.

## How to read the marks

- Held: the pack teaches it, in the file named.
- Thin: touched, but a method, table or decision rule is missing; what is
missing is stated.
- Missing: no file teaches it.

## The tree

### Technical

**Crawl and index**

- Crawling, rendering and indexing pipeline: **held**.
  `seo-specialist/frameworks/crawl-render-index.md`
- Robots.txt, meta robots and X-Robots-Tag: **held**.
  `seo-specialist/frameworks/crawl-render-index.md`,
  `ai-search/crawlers-and-access.md`
- XML sitemaps and index files: **held**.
  `seo-specialist/frameworks/crawl-render-index.md`
- Canonicals and duplicate handling: **held**.
  `seo-specialist/frameworks/duplicates-facets.md`
- Faceted navigation and parameters: **held**.
  `seo-specialist/frameworks/duplicates-facets.md`
- Crawl budget and log file analysis: **held**.
  `seo-specialist/playbooks/log-file-analysis.md`
- Indexing triage and coverage reports: **held**.
  `seo-specialist/frameworks/indexing-triage.md`
- JavaScript SEO and rendering diagnostics: **held**.
  `seo-specialist/playbooks/javascript-rendering-diagnostics.md`
- Pagination and infinite scroll: **thin**.
  `seo-specialist/frameworks/duplicates-facets.md`; no pagination, load-more and
  infinite-scroll decision table
- HTTP status codes, redirects and chains: **held**.
  `seo-specialist/playbooks/site-move-redirects.md`
- Site architecture and internal linking: **held**.
  `seo-specialist/frameworks/architecture-linking.md`
- URL structure and slugs: **thin**.
  `seo-specialist/playbooks/site-move-redirects.md`; no URL design rules (Arabic
  slugs, encoding, case)

**Performance**

- Core Web Vitals (LCP, INP, CLS): **held**.
  `seo-specialist/frameworks/core-web-vitals.md`,
  `google-data/pagespeed-metrics.md`
- Image, font and script optimisation: **thin**.
  `seo-specialist/frameworks/core-web-vitals.md` names the levers; no image,
  font-loading and script-deferral recipes
- Mobile-first indexing and responsive checks: **thin**. No mobile-first
  indexing parity checks (content, links, structured data)
- HTTPS, security headers and hosting: **held**.
  `seo-specialist/playbooks/penalty-security-recovery.md`
- CDN, caching and edge SEO: **thin**.
`seo-specialist/frameworks/core-web-vitals.md`; no edge SEO, caching headers and
  worker rules
- HTML and CSS basics for SEOs: **held**.
  `seo-specialist/frameworks/html-css-basics.md`

**Markup**

- Structured data and schema types: **held**.
  `seo-specialist/frameworks/structured-data.md`
- Entity graph and knowledge panels: **held**.
  `seo-specialist/frameworks/structured-data-entity-graph.md`
- Titles, meta descriptions and snippets: **held**.
  `seo-specialist/frameworks/titles-media.md`
- Images, alt text and image search: **thin**.
`seo-specialist/frameworks/titles-media.md`; no image-search, image sitemap and
  alt-text rules in depth
- Video SEO and YouTube: **held**.
  `seo-specialist/frameworks/youtube-and-video-seo.md`
- Open Graph, social cards and hreflang tags: **thin**. Hreflang held in
  `seo-specialist/playbooks/hreflang-pairs.md`; Open Graph and social cards not
  taught
### Content

**Research**

- Keyword research and intent: **held**.
  `seo-specialist/playbooks/keyword-research.md`
- SERP analysis and feature targeting: **held**.
  `seo-specialist/frameworks/search-intent-serp.md`
- Keyword maps and cannibalisation: **held**.
  `seo-specialist/templates/keyword-map.md`
- Topic clusters and pillar pages: **held**.
  `seo-specialist/frameworks/clusters-eeat.md`
- Content gap and competitive gap analysis: **held**.
  `seo-specialist/playbooks/content-gap-brief.md`, `competitive-gap-analysis.md`
- Search demand forecasting and seasonality: **thin**.
`seo-specialist/playbooks/keyword-research.md`; no demand-seasonality curve and
  forecast method
- People Also Ask, questions and long tail: **thin**.
  `seo-specialist/frameworks/search-intent-serp.md`; no question mining at scale

**Creation**

- Content briefs and outlines: **held**.
  `seo-specialist/playbooks/content-gap-brief.md`
- On-page optimisation change sets: **held**.
  `seo-specialist/playbooks/on-page-change-set.md`
- E-E-A-T, authorship and trust signals: **held**.
  `seo-specialist/frameworks/clusters-eeat.md`
- Content refresh and decay: **held**.
  `seo-specialist/playbooks/content-refresh-decay.md`
- Pruning, consolidation and redirects: **held**.
  `seo-specialist/frameworks/pruning-consolidation.md`
- Programmatic and templated pages: **held**.
  `seo-specialist/frameworks/programmatic-seo-guardrails.md`
- AI-generated content policy and quality: **thin**.
  `seo-specialist/frameworks/programmatic-seo-guardrails.md`; no scaled-content
  policy reading
- Product, category and listing page SEO: **thin**.
  `seo-specialist/playbooks/store-seo.md`; no category-page and faceted-listing
  copy craft
- Editorial, news and Discover: **thin**.
  `seo-specialist/frameworks/crawl-render-index.md`; no Discover and Top Stories
  method
### Authority

**Links**

- Link building and digital PR: **held**.
  `seo-specialist/playbooks/link-building.md`
- Link quality, toxic links and spam: **held**.
  `seo-specialist/frameworks/link-quality-spam.md`
- Disavow and manual actions: **held**.
  `seo-specialist/playbooks/penalty-security-recovery.md`
- Brand mentions and unlinked mentions: **thin**.
  `seo-specialist/frameworks/link-quality-spam.md`; no unlinked-mention outreach
  method
- Data studies and linkable assets: **held**.
  `seo-specialist/playbooks/digital-pr-data-studies.md`
- Reviews and reputation signals: **thin**.
  `seo-specialist/playbooks/local-seo.md`; no review-generation and response
  method

Continues in seo-specialist-2.md.
