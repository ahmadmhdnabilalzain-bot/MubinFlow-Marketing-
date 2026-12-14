# Questions D51: AI search sources read 2026-12-14

Answer from the pack alone. Expert items are marked (expert); selection
items (selection).

### Q1 (expert)
Name three things the Search Console Generative AI performance report
does not include or does differently from Performance.

Expected: It leaves out Search Labs experiments and the Gemini app; it is
  absent below enough impressions or if the property is excluded; dates
  are Pacific Time; chart totals count the property once, so they can
  differ from the page table.

File: ai-search/measurement.md

### Q2 (expert)
Which GA4 default channel holds ChatGPT visits, and where do AI Overview
visits go?

Expected: AI Assistant (medium ai-assistant when the referrer matches the
  list). AI Overviews and AI Mode count as Organic Search.

File: ai-search/measurement.md

### Q3 (selection)
A client says "prove AI sends us customers". Which data first, and which
vendor claim do you not quote as fact?

Expected: Analytics referrals and conversions first. The Cloudflare
  "three to over five times" conversion figure is a vendor claim.

File: ai-search/measurement.md

### Q4 (expert)
A competitor sells "AI SEO" with an llms.txt and chunked pages. What does
Google's guide say?

Expected: Google Search ignores llms.txt and does not need chunking or
  rewriting for AI; neither helps nor harms.

File: ai-search/content-that-gets-cited.md

### Q5 (expert)
A team plans a page for every fan-out query. Verdict?

Expected: Doing so to steer results is scaled content abuse under Google's
  policy; answer the follow-up questions on the right pages and link them.

File: ai-search/content-that-gets-cited.md

### Q6 (selection)
Indexed page, never cited, tiny budget. What first?

Expected: Fix the answer first, the missing fact, then sources, on the five
  revenue pages. Not new thin pages.

File: ai-search/content-that-gets-cited.md

### Q7 (expert)
Which Organization properties does Google call a trust signal, and what
is the logo size rule?

Expected: vatID, where the client has one. Logo at least 112 by 112 px,
  crawlable, readable on a white background.

File: ai-search/entity-and-brand-signals.md

### Q8 (selection)
Namesake confusion: what do you set, and why not rename?

Expected: legalName, sameAs to the licence record and chamber listing, an
  About page stating the difference. Renaming costs more.

File: ai-search/entity-and-brand-signals.md

### Q9 (expert)
What does OpenAI say about site-owner control of agent actions?

Expected: No feature lets a site limit which actions users take; OpenAI
  requires human review before any consequential action.

File: ai-search/ai-agent-readiness.md

### Q10 (expert)
Is UAE named for Google's UCP checkout terms?

Expected: No: the terms page lists the US, Canada, Australia and the UK.
  Do not promise it.

File: ai-search/ai-agent-readiness.md

### Q11 (selection)
A lead-generation clinic site asks to be agent ready. Plan?

Expected: Labelled forms, real buttons, no CAPTCHA wall; skip MCP and UCP.

File: ai-search/ai-agent-readiness.md

### Q12 (expert)
Which Merchant Center image rule is dated, and what must AI-generated
product images keep?

Expected: At least 500 by 500 px, enforced from 31 January 2027. AI images
  must keep IPTC metadata such as TrainedAlgorithmicMedia.

File: ai-search/shopping-and-local.md

### Q13 (expert)
A retailer says "ChatGPT will update our cart from the feed". True?

Expected: No. The feed is catalogue data delivered as full snapshots;
  browser use is separate and the feed does not update a cart.

File: ai-search/shopping-and-local.md

### Q14 (selection)
A UAE retailer wants "buy in ChatGPT". What do you promise?

Expected: No date. Do the feed work that serves Google and ChatGPT; the
  programme list on the day governs; the Hub page was unreadable, so
  state the reading as unverified.

File: ai-search/shopping-and-local.md

### Q15 (expert)
What did Ahrefs' llms.txt study measure, and what does it not show?

Expected: 137,210 domains with May 2026 traffic; 97 per cent of files got
  zero requests; no AI-bot requests for absent files. It shows requests,
  not citation effect, on one vendor's analytics sample.

File: ai-search/signposts.md

### Q16 (expert)
Cloudflare Content Signals: what does a blank ai-input mean?

Expected: Preference not expressed in robots.txt, not "no preference".

File: ai-search/signposts.md

### Q17 (selection)
Client asks for llms.txt, schema and IndexNow. Order?

Expected: Sitemap and crawling first, matching structured data, feeds if a
  catalogue, IndexNow for Bing on fast-changing sites, llms.txt last with
  no promise.

File: ai-search/signposts.md

### Q18 (expert)
Does the Search Console generative AI setting change model training?

Expected: No. It governs grounding and display in AI Overviews and AI
  Mode; Google-Extended handles training and non-Search grounding.

File: ai-search/how-ai-search-works.md

### Q19 (expert)
Does disallowing Applebot-Extended stop Applebot crawling?

Expected: No. It opts out of training; Applebot may still crawl and the
  content stays in Spotlight, Siri and Safari.

File: ai-search/how-ai-search-works.md

### Q20 (selection)
"ChatGPT does not name us." First check?

Expected: OAI-SearchBot access and CDN rules, not a rewrite.

File: ai-search/how-ai-search-works.md
