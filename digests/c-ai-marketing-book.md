# Digest C: AI for Marketing and Product Innovation

## 1. The source

AI for Marketing and Product Innovation: Powerful New Tools for
Predicting Trends, Connecting with Customers, and Closing Sales.
A.K. Pradeep, Andrew Appel and Stan Sthanunathan. Wiley, 2019.
(Read pages 1 to 260 of 267 of the PDF; the last pages are index.)

Reading note: roughly the first 40% (chapters 1 to 7) is a lay primer
on rules, neural nets, clustering, regression, Word2Vec and data
cleaning. The applied method is in chapters 8 to 13. Chapters 14 and
15 are opinion on agencies and staffing. The authors sell a metaphor
and neuroscience engine (one is the founder of that vendor), so every
"non-conscious" claim is vendor theory with no evidence shown. Treat
those parts as hypotheses, not rules.

## 2. Methods, frameworks and decision rules

### 2.0 What is dated or hype (skip or discount)

- Pre-2020 tooling: Word2Vec, k-centres, expert systems, MATLAB, a
  claim that bots will handle 85 per cent of service. Today a large
  language model does the extraction the book assigns to bespoke code.
- Claims that 95 per cent of buying is non-conscious, that female
  listeners prefer female voice-overs, that music taste is set at 15
  to 22, and age and sex "language codes". Weak, stereotyped, unsourced.
  Do not put these in client work.
- Inferring personality from purchases or loyalty data. It is a
  sensitive inference under the UAE data law and platform rules.
  Do not adopt without compliance sign-off.
- Probability lessons (Bayes) are sound and timeless; the AlphaZero
  chapter is an illustration only.

### 2.1 Order of work (ch. 1)

Name the question and the metric, gather clean consented data, pick the
audience, then choose the tool. No tool before question and data.

### 2.2 Rules versus learning (ch. 2, 5, 6)

- Rules (if-then, expert systems) are cheap, explainable and right
  where cases are known; they break on special cases and when data
  changes faster than rules are written.
- Learning models use past data to estimate the future, so they find
  patterns people did not write down, but are opaque.
- Practical rule: start with an expert rule set to understand the
  system, then let a model tune it. Capture a retiring expert's rules
  as an asset instead of an exit note.
- Bayes lesson: with a rare outcome, even an accurate test gives mostly
  false alarms (a 90 per cent test on a 1 per cent condition gives
  about 1 true in 12 positives). A match on many traits is weak proof if
  many people fit. Use for alert and lead-score thresholds.
- Unknown unknowns: a model cannot warn of what it never saw, so keep a
  person watching.

### 2.3 Forecasting (ch. 4)

Forecast extends history; prediction adds other drivers. Split a series
into trend, cycle and noise; a random walk looks like a pattern, so do
not read shapes into noise. Simple tools first.

### 2.4 Segmentation (ch. 4, 11)

- Two goals: re-cut existing customers, and find new ones.
- Five tests for a usable segment: measurable; big enough to justify
  effort; reachable; the team can actually message it; clearly different
  from other segments. Fewer segments if budget is thin.
- Data kinds: behavioural, contextual (where, when, occasion),
  demographic, geographic, psychographic, lifestyle and cultural, social.
  The hard part is joining them at the individual level, not the maths.
- Method ladder: (1) factor or cluster analysis on one joined data set
  to find the few variables that drive purchase; (2) need or idea based
  segmentation for new targets; (3) facet based: pull occasions, time
  of day, life pressures and daily tasks from reviews, social talk and
  call transcripts, then combine into a hypothesis such as an
  overworked single parent buying breakfast soup; (4) fuse the three
  views, using the quantitative cut for an existing base and the
  idea-based cuts for new customers; (5) give each segment its own
  features, bundle, service and wording.
- A model output such as a weighted blend of age and sex is not a
  segment until a person names it and decides the action.

### 2.5 Data supply and cleaning (ch. 7)

- Warning given first: use only data people consented to; vet data
  suppliers like a supply chain; do not reuse research data
  commercially; destroy biometric data on a schedule.
- Missing data: first ask whether it is random or patterned (patterned
  gaps bias the answer). Fixes in order: recover from another record or
  the customer; carry over a like value or last year's same period;
  regression fill; average fill last (it only confirms what you know);
  delete rows only when the set is large.
- Dummy data (fake names and numbers people type to get past a form)
  is a standing source of error; find and remove it.
- Scale: put time in one unit, rescale to a common range before
  combining, and normalise before any dimension-reduction step.
- Seasonal adjustment in four moves: gather at least three full cycles,
  average like periods, divide each average by the overall mean to get
  an index, divide each raw value by its index.
- Three kinds of outlier: a single point far off; a point odd only for
  its context or time; a collective burst (thousands of sends, a bulk
  copy). Check each before it enters a model.
- Join qualitative text to numbers (mixed methods) before analysis.

### 2.6 Trend and idea mining, two-corpus test (ch. 8, 13)

The central trick: compare what people are exposed to or consume (music,
shows, saved images, binge viewing) with what they say and search.

| Consumption | Talk | Class | Use |
|---|---|---|---|
| high | high | dominant | safe for established products |
| high | low | emergent | new launches, revival, early move |
| low | high | fading, or micro-trend | cheap social wit only |
| low | low | past | avoid; keep list; watch for return |

- Rules: build on dominant or emergent; never build products on fading
  ones; micro-trends are for small, fast social bets (tone, memes) to
  look current, never for budget or product.
- Past trends are a diagnostic list so no asset is stacked against them;
  re-check it for returns in altered form.
- Time-compression finding quoted: an ad's value correlates with its
  first five seconds; attention is short, so lead with the strongest
  cue.

### 2.7 Product innovation in nine steps (ch. 8)

1. Find the frames (metaphors) the category stands for (soup means
   comfort and home).
2. Class each as dominant, emergent, fading or past (2.6).
3. Find the contexts where the category appears in media and talk.
4. Keep contexts relevant to the category and the brand; extract
   concepts: occasions, places, pressures, aspirations, annoyances.
5. Combine concept fragments to generate a very large idea set.
6. Validate against real consumer talk: a good concept is mentioned
   lightly; no mention at all means too far out or unwanted.
7. Pick features and bundles by testing virtual bundles; choose which
   features to push and which to counter-programme against a rival.
8. Read adjacencies: if two categories share contexts, they are linked
   in the buyer's mind; extend, partner or add a service (home delivery
   as the service wrapper on a product idea).
9. Premium cues: colour (gold, black, red, white), natural materials,
   age and craft (aged, slow made), link to a known person, size and
   weight. Mine contexts for luxury cues before pricing up.

### 2.8 Pricing (ch. 9)

- Inputs by speed. Fast: weather, rival and category price, time of day,
  paycheque timing, currency, social buzz, ad cost per click, stock
  levels and wait time. Slow: consumer confidence, income, product
  perception, sentiment. Fix the model to the speed of each input.
- Control view: target a sales volume; measure actual volume live; move
  price by an amount proportional to the gap, its rate of change and
  its running total; set floors, ceilings and step limits.
- A heuristic price menu to layer on a cost-based floor: cost floor,
  demand-linked, loss leader, contrast price, odd endings, premium
  anchor, freemium, pay-what-you-want, reverse pop-out. (Bait-and-switch
  and fake surge are listed too; they are deceptive and must be refused.)
- Guard: price must never discriminate on a banned trait.
- Competing only on price means the product has no better metric; find
  one that makes price secondary.

### 2.9 Promotions and offers (ch. 10)

- Stage gate. Awareness: a teaser and category story. Information: one
  category-defining metric. Inquiry: compare with rivals, guide how to
  choose. Consideration: price, guarantees, bundle, service. Transaction:
  remove friction, saved details, loyalty speed-up. Enjoyment: help use
  it, support, tricks. Advocacy: reviews, referral rewards. Rule: do not
  offer a price cut to someone who is only looking for information.
- Five-part offer shape: opening frame, bridging feeling and context,
  the offer and action, the feeling after acting, closing frame. Keep a
  small library per slot, serve variants, and cluster results to see
  which parts convert (closed-loop).
- Free to paid and upsell: pick the moment from usage signals (an
  index of context and engagement), use gentle loss-aversion wording
  and peer proof, never hard sell; heavy pressure and hard-to-cancel
  plans fail on regulation or customer anger.
- Loyalty data: tag who buys which categories, rate of consumption,
  value versus luxury seekers; reward by need (cause-linked giving works
  in the authors' tests); a store-within-a-store of own-brand items
  removes the stigma of the value shelf.
- Switching rivals' buyers: do not race on price; link the rival's
  dominant frame to your emergent one, and swap only part of the context.

### 2.10 Brand work (ch. 12)

- Score a brand on five two-ended scales: openness, orderliness,
  extraversion, agreeableness, emotional stability. Define an end-point
  list of words and behaviours for each end. Track by comparing brand
  mentions with the end-point language, quarter by quarter, and relate
  scores to results across the category.
- Spokesperson test: score the person on the same five scales. Exact
  match amplifies; compensatory match moves the brand one step along a
  scale, but not so far that belief breaks.
- Portfolio test: same profile deepens a portfolio; different profile
  broadens it.
- Naming pipeline: set the five-scale profile; collect end-point words;
  find brands with a similar profile and study their names; generate
  from name types (blend, prefix, suffix, evocative, geographic,
  ingredient, rhyme, acronym); screen with the target group.

### 2.11 Creative and copy testing (ch. 13)

- Twelve-step story build: extract frames; check support in
  consumption and talk; keep dominant or emergent ones already tied to
  the brand; choose by topic; fix imagery; find contexts; rank by
  conscious support; favour deep but not clichéd contexts; write the
  story; pick music whose lyric fits.
- Length templates: 30 seconds (frame under 5; feeling by 10; function
  by 20; call by 25; brand close at 30); 15 s (frame, mixed message,
  call and brand); 8 s (frame, call); 5 s (frame and call together);
  print and banner (frame, message, call); change banner variants live.
- Pre-flight score list (low evidence, use as a labelled checklist
  only): early motion, novelty, small fixable surprise, partly hidden
  reveal, people shown, no problem-first opening, sound, slow motion,
  context present, frame present, brand cues present.
- Buying rule for programmatic: buy the slot only if frame, functional
  context and emotional context all show; else lower the bid or skip.
- B2B: read a request for proposal for the unspoken frame and the
  contexts behind it, then weave them into the response. Know a buyer by
  the frames they consume; only use public, lawful material.

### 2.12 Oversight (ch. 14)

State goals in detail; question a model before, during and after a
campaign; pull it when output turns offensive, data is corrupt or it is
hacked.

## 3. Gaps against the repo

Method: grep and skim of seven packs under skills/. Already covered, so
not gaps: rising versus size and life stages (trend-analyst trend-life,
what-rising-means); seasonal baselines (marketing-analyst baselines-
seasonality); noise and peeking (measurement test-statistics); RFM
(crm segmentation-personalisation); holdouts (media-mix-incrementality);
one-variable creative tests (strategist creative-testing); automation
governance (performance-lead); chatbot escalation (crm chatbots-ai-
replies); review mining (research-methods); entry points (stp-and-
entry-points); loyalty cost maths (retention-loyalty).

1. Two-corpus trend class (dominant, emergent, fading, past) and the
   micro-trend rule: no pack compares consumption with talk, or says
   fading items suit only cheap social wit. Add the table and a
   past-trend return watch. Files: skills/trend-analyst/frameworks/
   trend-life.md; skills/trend-analyst/playbooks/when-not-to-follow.md.

2. Idea-to-concept pipeline for new products and services: generate
   many, test against customer language, prioritise features, test
   bundles, read adjacencies, find premium cues. Strategist has
   jobs-to-be-done and sizing only. Files: skills/marketing-strategist/
   frameworks (new concept-generation-and-validation.md); playbooks
   (new product-concept.md); link from SKILL.md.

3. Segment acceptance tests (measurable, large enough, reachable,
   deliverable, distinct), occasion extraction from reviews and call
   notes, fusing views, and a named-cluster rule. Files: skills/
   marketing-strategist/frameworks/stp-and-entry-points.md; skills/
   crm-email-specialist/playbooks/segmentation-personalisation.md.

4. Offer timing by journey stage (no price cut at the information stage;
   comparison at inquiry; price and guarantee at consideration; friction
   at transaction; help at use; referral at advocacy). Files: skills/
   marketing-strategist/frameworks/offer-pricing.md; skills/crm-email-
   specialist/playbooks/lead-nurture-renewal.md.

5. Upgrade and free-to-paid trigger from usage signals, gentle
   loss-aversion wording, no hard-to-cancel design. Files: skills/crm-
   email-specialist/playbooks/core-flows.md (new upgrade flow); link
   skills/cro-specialist/frameworks/offers-and-dark-patterns.md.

6. Dynamic pricing: inputs by speed, closed-loop volume target with
   floors, ceilings and step limits, discrimination guard, refuse list
   (fake surge, bait-and-switch) pointing to compliance. Files: skills/
   marketing-strategist/frameworks/offer-pricing.md; skills/performance-
   lead/playbooks/scale-decision.md (guardrails for live price change).

7. Data-cleaning decisions: random versus patterned gaps with an ordered
   fix list, dummy form data, three outlier types for alert design,
   four-step seasonal index. Files: skills/marketing-analyst/frameworks/
   data-quality-checks.md; skills/marketing-analyst/playbooks/anomaly-
   alerts.md; skills/marketing-analyst/frameworks/baselines-seasonality.md.

8. Base-rate warning for scores and alerts (a good test on a rare case
   gives mostly false alarms); pack has peeking only. Files: skills/crm-
   email-specialist/playbooks/lead-scoring-routing.md; skills/
   measurement/test-statistics.md.

9. Brand scale and perception tracking: five scales with end-point
   wording, text mentions scored each quarter, link to category results;
   mark personality-to-offer mapping unproven. Files: skills/marketing-
   strategist/frameworks/brand-and-activation.md; skills/marketing-
   analyst/frameworks (new brand-perception-tracking.md).

10. Spokesperson fit (exact versus compensatory) and portfolio depth
    versus breadth. Files: skills/trend-analyst/frameworks/reading-
    public-figures.md; skills/marketing-strategist/playbooks/
    positioning-messaging.md.

11. Naming routine (profile, end-point words, type list, target-group
    screen) with Arabic and English reading checks and a trade-mark
    stop-and-ask. Files: skills/marketing-strategist/playbooks/
    positioning-messaging.md or new naming.md; link skills/arabic-editor
    and skills/compliance.

12. Per-length hook skeleton (frame, feeling, function, call, brand
    close) and a pre-launch rubric (early motion, people shown,
    benefit-first open), as [judgment] items only. File: skills/
    marketing-strategist/frameworks/creative-testing.md.

13. Contextual buy rule for paid placements: buy only when topic and
    context fit, else cut bid or exclude. File: skills/performance-lead/
    checklists/review-paid.md.

14. B2B proposal reading: find the unspoken priority in the buyer brief
    and reuse its words. File: skills/marketing-strategist/templates/
    win-plan.md.

15. Cause-linked offers: repo says never launch a charity appeal without
    checks; add a safe pattern (licensed charity, compliance-reviewed
    claim, owner approval as it changes public output). File: skills/
    marketing-strategist/frameworks/seasonality-planning.md.

16. Fast and slow demand input list (weather, rival price, ad cost,
    confidence, income) for forecasts and peak plans. Files: skills/
    marketing-analyst/playbooks/forecast-and-pacing.md; skills/
    performance-lead/playbooks/peak-season-plan.md.

Do not import: personality inference from purchase data; age and sex
wording rules; unsourced neuroscience figures; fake surge pricing.
Mark any adopted heuristic [judgment] and cite a modern source.
