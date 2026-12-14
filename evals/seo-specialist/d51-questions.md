# Questions D51: SEO sources read 2026-12-14

Answer from the pack alone. Expert items are marked (expert); selection
items (selection).

### Q1 (expert)
Give Google's three Core Web Vitals bands for LCP, INP and CLS.

Expected: LCP good up to 2.5 s, poor above 4 s; INP good up to 200 ms, poor
  above 500 ms; CLS good up to 0.1, poor above 0.25; judged at the 75th
  percentile of real visits.

File: seo-specialist/frameworks/core-web-vitals.md

### Q2 (expert)
Why can Lighthouse not report INP, and what stands in for it?

Expected: No user input occurs in a lab run; total blocking time is the lab
  proxy and is not itself a Core Web Vital.

File: seo-specialist/frameworks/core-web-vitals.md

### Q3 (selection)
Home page LCP is 4.1 s and time to first byte is the largest part. First
move?

Expected: Hosting and CDN, not images; TTFB alone can make 2.5 s
  impossible.

File: seo-specialist/frameworks/core-web-vitals.md

### Q4 (expert)
Does Google publish a title length limit or a description length limit?

Expected: No limit on title length; it truncates to device width. No
  published description limit; max-snippet sets a maximum.

File: seo-specialist/frameworks/titles-media.md

### Q5 (expert)
Name four conditions for a video to be indexed.

Expected: Indexed watch page; video in video, embed, iframe or object
  element; loads without a user action; not hidden; valid thumbnail at a
  stable URL.

File: seo-specialist/frameworks/titles-media.md

### Q6 (selection)
Arabic titles are truncated in results. What do you do?

Expected: Measure rendered width; cut qualifier, then place, never the main
  phrase or brand; test a Latin brand inside an Arabic title because a
  script mismatch can cause a rewrite.

File: seo-specialist/frameworks/titles-media.md

### Q7 (expert)
Which structured data properties are required for BreadcrumbList and for
Article?

Expected: BreadcrumbList: at least two ListItems. Article: none required,
  add the recommended ones that apply.

File: seo-specialist/frameworks/structured-data.md

### Q8 (expert)
A client asks for FAQ markup for a rich result. Answer.

Expected: The FAQ rich result stopped on 7 May 2026 and documentation was
  removed; do not sell it as visibility.

File: seo-specialist/frameworks/structured-data.md

### Q9 (selection)
A WordPress site has two SEO plugins and two Product blocks. Fix?

Expected: Pick one plugin to emit schema and disable the other's.

File: seo-specialist/frameworks/structured-data.md

### Q10 (expert)
What does Google say about deleting older content to look fresh?

Expected: It will not make the site seem fresh and is on Google's list of
  things that do not work; deleting is a last resort for content that
  cannot be salvaged.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q11 (expert)
Redirect chains: how many hops does Googlebot follow, and what does
Google advise?

Expected: Up to 10 hops; point straight to the final URL. 301 loses no
  PageRank.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q12 (selection)
A client wants every page under 10 clicks deleted. Response?

Expected: Decline; run the per-URL decision tree, merge overlaps first.

File: seo-specialist/frameworks/pruning-consolidation.md

### Q13 (expert)
How should paginated category pages be canonicalised, and does
rel=next/prev still matter to Google?

Expected: Each page its own canonical, never the first page; no fragment
  page numbers; Google no longer uses rel=next/prev.

File: seo-specialist/playbooks/store-seo.md

### Q14 (expert)
Merchant feed: preorder or backorder for an existing product taking
orders?

Expected: Backorder; preorder is for unreleased products. To hide a
  product temporarily, pause it, do not delete it.

File: seo-specialist/playbooks/store-seo.md

### Q15 (selection)
5,000 SKUs, supplier text only. Plan?

Expected: Templates from real attributes, hand-written copy for the top
  sellers, noindex duplicates until rewritten.

File: seo-specialist/playbooks/store-seo.md
