# Questions F5 part 2: cro-specialist unit F5

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-13. Expert items are marked (expert).
Selection items are marked (selection).

### Q20 (expert)
Consent excludes 45 percent of visits from a test. What do you do?

Expected: Continue only if the read-out says the result speaks only for
  consenters (over 40 percent is the pack's line); the rule for non-consenters
  is written in advance.

File: library/f5/experiment-qa.md Consent branches

### Q21 (expert)
How many cells is a 2 x 3 x 2 multivariate test, and what traffic does it need
  at a 4 percent rate and a 15 percent lift?

Expected: 12 cells. About 18,000 per cell, so about 216,000 visitors in
  total; at 30,000 a month that is over seven months.

File: library/f5/multivariate-and-bandits.md Cells and traffic

### Q22 (expert)
What is the risk of fractional factorial designs?

Expected: Aliasing: effects are confounded, so you cannot tell which variable
  caused a difference.

File: library/f5/multivariate-and-bandits.md Multivariate

### Q23 (expert)
When does a bandit fit, and why is the SRM check different for it?

Expected: A short-lived decision (a three-day banner, five or more arms, a fast
  metric) where regret matters. Its allocation is uneven by design, so the A/B
  sample-ratio check does not apply; with three or fewer arms or a long-lived
  winner use A/B.

File: library/f5/multivariate-and-bandits.md Bandits

### Q24 (expert)
What does the evidence say about the decoy effect on pricing pages, and what do
  you measure?

Expected: It is real in narrow lab conditions; reliably shifting real page
  choices is not well supported. Anchors, proof and defaults are better
  supported. Measure revenue per visitor, not plan share.

File: library/f5/pricing-page-tests.md The decoy effect

### Q25
What length and shape should a headline have, and what did the web-writing
  study find?

Expected: About 8 to 12 words naming the outcome in the buyer's words. Concise
  text improved usability 58 percent, scannable layout 47, objective language
  27 in the classic study.

File: library/f5/headline-and-value-prop.md How people read

### Q26
Give the video page rules for loading and motion.

Expected: User-started playback; poster plus preload none; loading lazy below
  the fold; preload the poster at high priority if it is the LCP element;
  respect reduced motion; captions.

File: library/f5/video-on-page.md Page rules

### Q27
Which five filters and four sorts should a product list offer?

Expected: Filters: price, user rating, colour, size, brand (plus
  category-specific ones). Sorts: price, user rating, best-selling, newest.

File: library/f5/merchandising-tests.md Filters and sorting

### Q28
Where must delivery cost appear, and where does the pack start a free-delivery
  threshold?

Expected: Estimated cost with the threshold on the product page and in the
  cart, not only in a banner. Threshold starts about 15 to 25 percent above the
  median basket, checked against margin after delivery.

File: library/f5/shipping-and-delivery-messaging.md

### Q29
What three things must you be able to do in an audited cancel flow, and what
  default does the pack set for subscriptions?

Expected: Find cancel, decline any offer, finish without calling anyone.
  Default is one-time purchase; pre-ticked recurring is a dark pattern here.

File: library/f5/subscription-flows.md Cancel flow

### Q30
Which three components make up a search Quality Score, and what fixes a mixed ad
  group?

Expected: Expected click-through rate, ad relevance and landing page
  experience. Split mixed ad groups into
  themes and match ad language to search terms; one ad group, one theme, one
  page.

File: library/f5/channel-scent.md Search

### Q31
What makes a click-to-WhatsApp ad work as a page, and how is the channel told
  apart?

Expected: The prefilled message and greeting are the page: write it in the ad's
  words and test it opens correctly. Reply time is the conversion rate. Add a
  code to the message to tell the channel.

File: library/f5/channel-scent.md Click to WhatsApp

### Q32 (selection)
Brief: a clinic with 2,500 visits a month, owners say people cannot find
  insurance information. Which approach, and why not the others?

Expected: Site-search log first (free), then the client's buyer notes and
  a 30-run tree test of the current menu. Not a multivariate test or a live
  A/B test: traffic is far too low; not a card sort alone, which does not prove
  the current labels fail.

File: library/f5/site-search-analysis.md Choosing;
  card-sorting-and-tree-tests.md Choosing

### Q33 (selection)
Brief: test a new headline, image and button together on a page with 30,000
  visits a month. Which design?

Expected: Sequential A/B tests, one element at a time, headline first. Not
  multivariate: 8 cells need about 8 times the per-arm sample, over 100,000
  visitors a month is the pack's floor and then only up to four cells.

File: library/f5/multivariate-and-bandits.md Choosing

### Q34 (selection)
Brief: eight banner variants for a three-day sale ending Friday. Which method?

Expected: A bandit (Thompson sampling or the tool's bandit mode): short life,
  many arms, fast metric, no lasting learning needed. Not an A/B/n test, which
  would end after the sale.

File: library/f5/multivariate-and-bandits.md Bandits; Choosing

### Q35 (selection)
Brief: a heavily cached store wants to test showing the price per month against
  per day. Which route and why not the others?

Expected: Server side or flag with the assignment in the cache key, because
  price touches logic and the CDN would serve one version. Not a visual editor
  alone (flicker, cache) and not a bandit.

File: library/f5/test-engineering.md Four delivery routes; Caching and edge

### Q36 (selection)
Brief: a new site with no buyers launches in six weeks. Which research?

Expected: The compressed model: heuristic review, technical checks, the
  client's notes labelled as prospects', five-second and first-click tests on
  the first screen as task-visitor runs. No maps, no tree test of a menu with
  no traffic, no live test.

File: library/f5/research-led-model.md Choosing; research-sprint.md

### Q37 (selection)
Brief: the owner wants a deliberately weak middle tier added to push people to
  the top plan. What do you recommend?

Expected: Do not add it on the decoy story. Test it only as an A/B on revenue
  per visitor with a refund guardrail; keep three tiers only if they let buyers
  self-sort. Any price change is the owner's decision.

File: library/f5/pricing-page-tests.md The decoy effect; Choosing

### Q38 (selection)
Brief: a coffee subscription wants the subscribe option pre-ticked and
  cancellation by phone. What do you say?

Expected: Default to one-time purchase, show terms and next charge before
  payment, and keep cancel findable and doable online; the compliance lead
  reviews. The pack does not claim compliance.

File: library/f5/subscription-flows.md

### Q39 (expert)
Expert: a test shows 9,400 against 8,600 on a 50/50 split behind a CDN.
  Diagnose and act.

Expected: Sample ratio mismatch (p about 2.5e-9). Check the cache key first: a
  cached page that ignores the arm; also slow variant, bots, redirect. Stop,
  fix, restart with a new seed, discard the first data.

File: library/f5/test-build-marsa-furniture.md; experiment-qa.md

### Q40 (expert)
Ten segments are read after a flat test. What is the chance at least one shows
a false winner at the 5 percent level, and what is the rule?

Expected: 1 minus 0.95 to the 10th power, about 40 percent. Only a segment
written in the experiment plan before launch can be read; any other is a lead
for a new test.

File: library/f5/segmentation.md Segments after a test
