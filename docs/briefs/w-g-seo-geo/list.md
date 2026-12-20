# The owner's SEO and GEO list, word for word (LEDGER 4tc)

Wrapped to 78 characters. Wording and numbers unchanged, including
the group ranges in the headings, which differ from the item numbers
(the items run 1-100 without gaps). The owner's source links are in
sources.md beside this file; each group ends with a pointer to them.

100 THINGS TOP BRANDS NEVER DO IN SEO & GEO (FLAGSHIP BLACKLIST)


## 1. AI Crawler Access & Technical Architecture (1–20)

1. Never accidentally block AI search bots (`OAI-SearchBot`, `PerplexityBot`,
   `Claude-SearchBot`, `Googlebot`, `Bingbot`) in your `robots.txt` or
   Cloudflare WAF firewall settings.
2. Never rely purely on client-side JavaScript rendering (`CSR` / empty `<div
   id="root">`) for public marketing pages—AI crawlers and search bots
   struggle to execute heavy JS; always serve clean Server-Side Rendered
   (`SSR`) or Static (`SSG`) HTML.
3. Never hide core product explanations, pricing, or service details behind
   interactive tabs, accordions, or modals that aren't rendered in the initial
   DOM HTML.
4. Never omit a clean, curated `/llms.txt` and `/llms-full.txt` Markdown index
   at your root domain (`yourdomain.com/llms.txt`) to give AI agents a
   noise-free map of your core pages, pricing, and brand facts.
5. Never dump every single URL, tag archive, or legal boilerplate page into
   `/llms.txt`—keep it strictly curated to your highest-authority canonical
   pages.
6. Never forget to include a `Last Updated` timestamp in `/llms.txt` and on
   key articles—LLMs apply heavy recency bias when choosing which source to
   cite.
7. Never ship broken canonical tags (`rel="canonical"`) or conflicting `http`
   vs `https` / `www` vs non-`www` redirects that split domain authority.
8. Never block CSS or JS assets required for layout rendering in `robots.txt`.
9. Never serve slow pages that fail Core Web Vitals (`LCP > 2.5s`, `INP >
   200ms`, `CLS > 0.1`)—slow TTFB causes AI retrieval bots to time out
   mid-crawl.
10. Never leave staging subdomains (`staging.yourdomain.com` or `.vercel.app`
    previews) indexable without `noindex` headers—duplicate staging sites
    cannibalize your main domain and confuse AI entity extraction.
11. Never use hash-based URLs (`/#services`, `/#pricing`) instead of clean,
    semantic, crawlable URL slugs (`/services`, `/pricing`).
12. Never bury key commercial pages 5+ clicks deep in site architecture; keep
    every core page within 2 clicks of the homepage.
13. Never ship an XML sitemap (`sitemap.xml`) containing `404` URLs, `301`
    redirects, or `noindex` pages.
14. Never ignore Bing Webmaster Tools—ChatGPT Search relies heavily on Bing's
    index alongside real-time retrieval.
15. Never disable Google Search Console's AI feature inclusion settings or
    leave indexing coverage errors unresolved.
16. Never gate every single piece of educational or comparative content behind
    a mandatory login wall—LLMs cannot cite what they cannot read.
17. Never use unreadable, randomly generated URL slugs (`/p?id=89234` or
    `/blog/post-1`).
18. Never allow infinite calendar or filter parameter URLs
    (`?sort=asc&filter=x&page=99`) to create millions of thin crawl-trap
    pages.
19. Never forget proper HTTP status codes (never return a `200 OK` soft-404
    page for a missing URL).
20. Never neglect tracking AI referral traffic separately in analytics
    (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`).
    [sources: group 1 in sources.md]

## 2. Content Structure & "Answer-First" Extractability (21–45)

21. Never bury the direct answer 600 words deep beneath fluffy storytelling
    introductions—always place a crisp, factual 40–60 word direct answer block
    (`BLUF` — Bottom Line Up Front) immediately under every H1 and H2.
22. Never write vague, clever, or poetic H2 headings ("The Future of Growth");
    phrase H2s as exact buyer questions or clear entity statements ("How much
    does enterprise SEO & GEO cost in Dubai?").
23. Never write giant, unbroken 400-word walls of text—chunk content into
    clean, self-contained semantic passages with clear subheadings that RAG
    (Retrieval-Augmented Generation) systems can extract verbatim.
24. Never publish generic, commodity "7 Tips for Marketing" AI-rewritten
    fluff—Google and LLMs actively filter out derivative content that lacks
    original Information Gain.
25. Never make vague claims like "many clients see huge growth"—replace
    adjectives with verifiable statistics, named sources, and direct expert
    quotes (proven to increase AI citation rates).
26. Never hide pricing models or tier structures completely—when users ask
    ChatGPT "How much does [Your Brand] cost?", AI will hallucinate or
    recommend a competitor if your site lacks clear pricing context.
27. Never ignore comparison and alternative queries ("[Your Brand] vs
    [Competitor]" or "Best [Category] platforms in UAE")—publish objective,
    structured comparison tables using clean HTML `<table>` tags.
28. Never use images of tables or screenshots of charts instead of real
    semantic HTML `<table>` elements and structured lists (`<ul>`, `<ol>`)
    that LLMs can parse cleanly.
29. Never stuff exact-match keywords unnaturally into sentences (`"best
    digital marketing agency Dubai best SEO agency Dubai"`).
30. Never write thin, 200-word stub pages for every neighborhood or minor
    keyword variation ("doorway pages").
31. Never use pronouns excessively ("It helps them do this faster") when
    defining your product—repeat explicit entity names ("Mubeen Flow automates
    multi-channel attribution for UAE brands") so extracted passages make
    sense out of context.
32. Never omit a dedicated, fact-dense Brand Hub / About page stating your
    exact legal name, founders, headquarters location, core products, target
    regions, and official positioning in plain declarative sentences.
33. Never leave FAQ sections off high-intent service and product pages—Q&A
    pairs mirror conversational AI prompts directly.
34. Never write bloated, rambling answers inside FAQ accordions; keep each FAQ
    answer concise, self-contained, and under 80 words.
35. Never publish content without visible publication dates, last-updated
    dates, and verifiable author credentials.
36. Never ignore natural conversational phrasing and long-tail buyer intent in
    favor of rigid 2-word head keywords.
37. Never use clickbait headlines that fail to deliver the promised answer in
    the first paragraph.
38. Never duplicate identical product or service descriptions across multiple
    pages.
39. Never neglect glossary or definition sections for proprietary frameworks
    and industry terms you want your brand to own.
40. Never leave old, outdated 2022/2023 statistics sitting un-refreshed on
    evergreen pillar pages.
41. Never write passive, ambiguous brand positioning that leaves an LLM unsure
    what category you belong to.
42. Never forget to state your geographic service footprint explicitly (e.g.,
    Dubai, Abu Dhabi, UAE, GCC) on core entity pages.
43. Never use complex jargon without immediately defining it in plain
    language.
44. Never split a single cohesive guide across 5 paginated URLs (`?page=2`,
    `?page=3`).
45. Never publish unverified AI-generated hallucinations on your own blog—one
    factual inaccuracy poisons how LLMs summarize your brand. [sources: group
    2 in sources.md]

## 3. Entity Graph, Schema.org & Structured Data (46–65)

46. Never ship a page without valid JSON-LD Schema.org structured data
    matching the visible page content.
47. Never use incomplete `Organization` schema—always connect `name`, `url`,
    `logo`, `foundingDate`, `founder`, `areaServed`, `contactPoint`, and
    `sameAs` links to all verified official profiles (LinkedIn, X, Crunchbase,
    Instagram, YouTube).
48. Never omit `FAQPage` JSON-LD schema on pages containing Q&A sections.
49. Never omit `SoftwareApplication`, `Product`, or `Service` schema with
    explicit `offers`, `priceCurrency`, and `description` attributes.
50. Never leave schema entities disconnected—use `@id` references
    (`#organization`, `#founder`, `#website`) to link your `Article`,
    `Service`, and `Person` schemas into a unified Knowledge Graph.
51. Never mark up hidden content in JSON-LD that does not actually appear
    visibly on the page (violates Google's structured data guidelines).
52. Never ship broken JSON-LD syntax without validating it in Google's Rich
    Results Test and Schema.org Validator.
53. Never use generic `WebPage` schema alone when specific types
    (`TechArticle`, `HowTo`, `ComparisonPage`, `LocalBusiness`) apply.
54. Never forget `Person` schema with `sameAs` links (LinkedIn, X,
    publications) for founders and article authors to establish E-E-A-T
    authority.
55. Never leave inconsistent company names, phone numbers, or addresses across
    your JSON-LD schema, footer, and external directories (NAP consistency).
56. Never omit `BreadcrumbList` schema on nested pages to clarify site
    hierarchy for crawlers.
57. Never forget `inLanguage` attributes (`"en"`, `"ar"`) inside your JSON-LD
    structured data on bilingual pages.
58. Never use fake `AggregateRating` review stars in schema without genuine,
    verifiable user reviews displayed on the page.
59. Never rely only on JSON-LD while leaving your visible HTML copy vague—LLMs
    cross-check structured data against visible prose.
60. Never forget OpenGraph (`og:title`, `og:description`, `og:image`) and
    Twitter Card metadata on every public route. [sources: group 3 in
    sources.md]

## 4. Bilingual (English / Arabic) & International SEO/GEO (66–80)

61. Never serve Arabic and English content on the exact same URL dynamically
    via JS state without distinct, crawlable URLs (`/en/...` and `/ar/...`).
62. Never omit bidirectional `hreflang` tags (`hreflang="en"`,
    `hreflang="ar"`, `hreflang="x-default"`) linking every English page to its
    exact Arabic counterpart and vice versa.
63. Never point `hreflang` tags to redirected URLs, `404` pages, or
    non-canonical URLs.
64. Never set `rel="canonical"` on an Arabic page pointing to the English
    page—each language version must be self-canonicalizing.
65. Never use raw machine-translated Arabic slugs or stiff, unnatural Arabic
    phrasing that fails to match how UAE/GCC executives actually prompt AI in
    Arabic.
66. Never forget `lang="ar" dir="rtl"` on the root `<html>` tag of Arabic
    routes.
67. Never neglect optimizing for Arabic AI prompts separately—users querying
    ChatGPT or Gemini in Arabic often retrieve different regional sources than
    English prompts.
68. Never leave untranslated English metadata (`<title>`, `meta description`,
    `alt` tags, JSON-LD descriptions) on `/ar/` pages.
69. Never mix English and Arabic body copy randomly inside the same paragraph,
    which degrades semantic embedding quality.
70. Never ignore local UAE/MENA regional entities, currency (`AED`), and local
    terminology in your Arabic content strategy.

## 5. Off-Site Authority, Brand Mentions & Media SEO (81–100)

71. Never treat GEO as an on-site-only checklist—LLMs synthesize answers
    heavily from third-party consensus across Reddit, YouTube, LinkedIn, G2,
    Clutch, and industry press.
72. Never leave your brand unrepresented or undefended in high-ranking Reddit
    threads, Quora discussions, and niche forums where buyers ask for
    recommendations.
73. Never post spammy, fake astroturfing comments on Reddit—AI models and
    moderators easily detect and penalize inorganic self-promotion.
74. Never ignore YouTube—AI engines frequently cite YouTube video transcripts
    and chapters when answering "how-to" and product comparison prompts.
75. Never publish videos without clean, accurate transcripts, keyword-rich
    descriptions, and structured chapter timestamps.
76. Never use generic image filenames (`IMG_4829.png`, `hero-final-v2.webp`)
    instead of descriptive entity filenames
    (`mubeen-flow-ai-marketing-attribution-dashboard.webp`).
77. Never leave image `alt` attributes empty or stuffed with spam
    keywords—write clear, factual descriptions of what the image shows.
78. Never neglect an active, authoritative founder and company presence on
    LinkedIn—LLMs frequently pull B2B executive and product credibility
    signals from LinkedIn articles and posts.
79. Never buy cheap, spammy PBN backlinks or Fiverr link packages—they destroy
    domain trust in both Google Search and AI retrieval filters.
80. Never ignore unlinked brand mentions on reputable regional tech
    publications (e.g., Wamda, Magnitt, Arabian Business, Gulf
    Business)—co-occurrence of your brand next to category keywords trains
    LLMs to associate you with the category.
81. Never leave your Google Business Profile, Apple Business Connect, or Bing
    Places incomplete if targeting local Dubai/UAE visibility.
82. Never allow outdated descriptions of your pricing, features, or
    positioning to persist across third-party software directories (G2,
    Capterra, Product Hunt).
83. Never use generic anchor text like `"click here"` or `"read more"` for
    internal links—use descriptive entity anchor text.
84. Never leave high-authority pages orphaned without internal links pointing
    to and from related topic clusters.
85. Never neglect original data studies, regional UAE benchmark reports, or
    proprietary surveys—original statistics are the #1 magnet for both
    editorial backlinks and LLM citations.
86. Never duplicate meta descriptions or `<title>` tags across multiple pages.
87. Never exceed `55–60` characters for `<title>` tags or `150–155` characters
    for meta descriptions without front-loading the core entity.
88. Never ignore `404` logs—redirect moved or retired URLs with clean `301`
    redirects to the closest relevant page.
89. Never publish PDF-only whitepapers without an accompanying crawlable HTML
    summary page—HTML extracts far more reliably in RAG pipelines.
90. Never forget to include a concise "Key Takeaways" bullet list at the top
    of long-form articles for instant AI summarization.
91. Never let your brand's core value proposition differ wildly between your
    homepage, LinkedIn, Crunchbase, and schema—entity consistency builds LLM
    confidence.
92. Never ignore competitor citation analysis—regularly test buyer prompts in
    ChatGPT, Perplexity, and Gemini to see which URLs AI cites instead of you.
93. Never treat SEO and GEO as a one-time launch task—audit AI visibility and
    refresh core pages quarterly.
94. Never sacrifice human readability and executive polish just to game an AI
    parser—if a page reads like a robot wrote it for robots, human buyers
    won't convert.
95. Never hide behind vague marketing buzzwords when clear, specific product
    capabilities win both search rankings and AI recommendations.
96. Never ignore page-level E-E-A-T signals (real team photos, verifiable UAE
    registration/address, transparent methodology, client case studies with
    real metrics).
97. Never allow third-party scripts or chat widgets to inject noisy text into
    the top of your DOM ahead of your primary `<h1>` content.
98. Never leave broken outbound links pointing to dead external sources.
99. Never launch a web app where all valuable content lives behind
    `/app/login` while the public marketing domain has only a single thin
    landing page.
100. Never separate your visual brand authority from your technical
     discoverability—the world's best-designed flagship product fails if
     neither Google nor ChatGPT knows it exists.
