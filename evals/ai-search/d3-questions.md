# Questions D3: ai-search depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
What does `max-snippet:0` do, and what does it also limit?

Expected: Equals nosnippet: no text snippet, and the page may not be a direct
  input to AI Overviews and AI Mode. It does not touch image previews.

File: crawlers-and-access.md

### Q2 (selection)
A publisher sells premium reports and wants a teaser only in Google. Which
  control, and why not nosnippet?

Expected: Allow indexing, set a short max-snippet and wrap premium text in
  data-nosnippet. nosnippet removes the teaser that sells.

File: crawlers-and-access.md

### Q3
Does Google-Extended in robots.txt remove a page from AI Overviews?

Expected: No. It is a token for training and other non-Search uses; Search
  answer use is changed by snippet controls, noindex or the Search Console
  setting.

File: crawlers-and-access.md

### Q4 (expert)
A client wants an llms.txt for Google AI Overviews. What do you say?

Expected: Google says Search ignores llms.txt, chunking and AI-only rewriting.
  It is harmless for other services; promise no Google gain.

File: content-that-gets-cited.md

### Q5 (selection)
Indexed page, never cited, category leader with its own price data. Which lever
  first?

Expected: Answer first and the missing fact, then publish the original data as
  non-commodity content. Not new variant pages: scaled content policy.

File: content-that-gets-cited.md

### Q6
What must be true before a page can show in Google generative features?

Expected: Indexed, snippet-eligible, and the site included in the generative AI
  features setting in Search Console.

File: content-that-gets-cited.md

### Q7 (expert)
Search Console shows impression share low on a core topic. What does it mean
  and what next?

Expected: AI responses rarely linked the site for that query group. Check
  freshness, add content that answers the group; do not sum it with prompt-set
  rates.

File: measurement.md

### Q8 (selection)
A client asks if AI sends customers. Which data first and why not a visibility
  score?

Expected: Analytics referrals and conversions first; a vendor score cannot be
  tied to revenue.

File: measurement.md

### Q9
Name two limits of the Search Console AI report.

Expected: Google features only, no ChatGPT or Perplexity; no prompt text; may
  be absent for small properties.

File: measurement.md

### Q10 (expert)
Which Organization properties disambiguate a UAE company from a namesake?

Expected: legalName as on the trade licence, name and Arabic alternateName,
  url, sameAs to authoritative records, address with AE, vatID where one
  exists, iso6523Code if held.

File: entity-and-brand-signals.md

### Q11 (selection)
Single-branch new firm, no press. Wikipedia entry or consistency audit?

Expected: Consistency audit, Business Profile and Organization markup; no
  independent notability for Wikipedia.

File: entity-and-brand-signals.md

### Q12
What is the minimum logo size Google states for Organization markup?

Expected: 112 by 112 px, crawlable, readable on white.

File: entity-and-brand-signals.md

### Q13 (expert)
What three views does a browser agent use, and how do you test each?

Expected: Screenshot, DOM and accessibility tree: phone screenshot, rendered
  DOM with scripts off and on, and the accessibility snapshot; fail on unnamed
  controls or price in image.

File: ai-agent-readiness.md

### Q14 (selection)
A clinic lead-gen site asks for MCP and UCP. What do you do?

Expected: Fix labels, buttons and forms; skip protocols as nothing is
  transacted.

File: ai-agent-readiness.md

### Q15
Is the UAE eligible for UCP checkout?

Expected: Not shown as listed in the sources read; check the day's page before
  promising.

File: ai-agent-readiness.md

### Q16 (expert)
From when is the 500 by 500 px product image rule enforced, and what about AI
  images?

Expected: 31 January 2027; AI-generated images must keep IPTC metadata such as
  TrainedAlgorithmicMedia.

File: shopping-and-local.md

### Q17 (selection)
UAE marketplace seller wants AI shopping visibility. Feed or blog posts?

Expected: Feed and marketplace listing; the product surface reads feeds. Blog
  posts do not feed it.

File: shopping-and-local.md

### Q18
Does a UAE Merchant Center price include VAT?

Expected: Yes: outside the US and Canada the price includes VAT, and must match
  the page and checkout.

File: shopping-and-local.md

### Q19 (expert)
Why can a better page fail to appear in ChatGPT search?

Expected: The bot may be blocked (OAI-SearchBot) so retrieval never finds it;
  fix access before content.

File: how-ai-search-works.md

### Q20 (selection)
Wrong fact in an AI answer: edit training or fix sources?

Expected: Fix cited live sources; training cannot be edited by a client.

File: how-ai-search-works.md

### Q21
What is query fan-out?

Expected: Several related searches generated at once from one question, used to
  ground the answer.

File: how-ai-search-works.md
