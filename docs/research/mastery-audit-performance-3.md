# Mastery audit, performance group: part 3, the shared packs

Read 2026-12-10. Index: `mastery-audit-performance.md`. Pack sizes
(lines): compliance 8,331; motion-design 7,060; video-production
5,918; video-editing 5,524; measurement 3,820; industry-playbooks
3,986; media-generation 3,698; platform-specs 2,547; uae-market
1,892; ecommerce 1,625; ai-search 1,542. Verified dates in the
packs: 2026-12-06.

## ecommerce

Job: gives every role the store, marketplace, payments, delivery
and retention facts for UAE selling. Bar: the best agency knows
marketplace and quick-commerce ads as media, not as a footnote.

### Gap E1 (rank 4): marketplace and quick-commerce ads. Size 1

`marketplace-advertising.md` is 66 lines: Amazon Sponsored Products
and noon Product and Brand Ads. Add: Amazon Sponsored Brands and
Display, Amazon DSP, Amazon Now; noon ad products and noon Minutes;
talabat (a retail-media event for brands and agencies was held in
Dubai on 24 November 2026; its self-serve, biddable buying was
discussed; the platform's own page is the source) and talabat mart;
Careem Quik; Carrefour and Lulu retail media; how rank on a
marketplace and its ads interact; pricing and fee changes; closed
measurement and how to compare it with blended return; off-site
retail media; feed requirements.
Sources: Amazon Ads and noon seller documentation; talabat and
Careem advertiser pages; Campaign Middle East coverage
(campaignme.com talabat talks, read 2026-12-10). Check a figure
before writing it; most trade summaries are secondary.

### Gap E2: agent shopping. Small, fold into unit 6

`ai-search/shopping-and-local.md` mentions the Universal Commerce
Protocol. Add to `product-feeds.md` the fields an agent needs and
a checklist for a Gulf store (price in AED, VAT shown, delivery
promise). Size 0.25.

## ai-search

Job: how AI answers find, cite and recommend a brand; access
decisions; measurement; Arabic. Bar: per-language prompt sets, dated
answer text kept, citation quality and brand accuracy tracked, and
paid placements read alongside.

Held: 18 files; products, crawlers and access, entity and brand
signals, third-party citations, Arabic and bilingual, measurement,
audit and wrong-facts playbooks. Strong.

### Gap A1 (rank 6): paid placements in AI answers. Size 0.5

Not held (no hit for ads in ChatGPT): OpenAI began testing ads in
ChatGPT on 9 February 2026 (US), opened self-serve in May, and as of
11 August 2026 listed the United Kingdom, Mexico, Brazil, Japan and
South Korea; the UAE was not named (OpenAI page read 2026-12-10).
Google tests ad formats in AI Mode and AI Overviews; Bing's AI mode
shows ads. Add `paid-in-answers.md`: formats, markets, labelling,
what a client should do now (read, do not buy, until the UAE is
named), how to measure, and the compliance note (clear marking as
advertising under the Media Council rules). Add a one-row summary
to `ppc-specialist` in unit 1. Size 0.5, with `compliance` check.

### Gap A2: Arabic and English reported apart. Small, inside A1

`measurement.md` already runs prompts in both languages. A vendor
study of paired Arabic and English healthcare prompts found almost
no overlap in cited sources (voctos.com, read 2026-12-10; indicative
only). Add one rule: report the two languages as separate scores,
never one blended figure.

## industry-playbooks

Job: sector knowledge for 12 sectors (real estate, healthcare,
financial, hospitality, food, retail, education, beauty, home
services, events, B2B, automotive) plus benchmarks. Bar: knows each
sector's platforms, rules and funnel.

### Gap I1 (rank 7): portals, metasearch and CRMs. Size 1

Held: the three property portals named; Trakheesi named. Gaps:
what portal advertising is (packages, boosts, lead quality, cost
per lead, reporting) for Property Finder, Bayut and dubizzle, and
for auto (dubizzle motors, Yallamotor); hotel and travel metasearch
and free booking links, Booking.com and Expedia, direct booking
strategy (no hit for Google Hotel ads); jobs boards for recruitment
clients; clinic booking aggregators; CRM routing of portal leads
into Bitrix24, HubSpot or Salesforce with an agent-speed rule
(sending and call hours are held in `compliance/electronic-
marketing.md`; link, do not repeat). Add a `lead-platforms.md` file
per sector or one
file with a sector table, and link from each playbook.
Sources: portal help centres (support.bayut.com read 2026-12-10),
Dubai Land Department's Trakheesi page, TDRA.

## platform-specs

Job: size, length and file limits; delivery ceilings; API limits.
Held: Google, Meta, LinkedIn, TikTok and Snap ads; display banners;
organic for ten platforms; email; refresh procedure (90 days for
paid). Bar: every surface the agents may buy or post to.

### Gap P1 (rank 14): missing surfaces. Size 1

Add `ads/` files for Amazon and noon ads, talabat and Careem,
Microsoft Advertising, Apple Ads, YouTube and connected TV, audio
(Spotify, Anghami), ChatGPT ads and Google AI Mode ads when formats
are published, Meta Advantage+ creative output specs, and DOOH
(common sizes, loop, file rules). Do after units 4, 6, 9, 10. Revise
`refresh-procedure.md` to name each new file. The refresh dates in
the pack are 2026-12-06; the 90-day paid refresh falls due early
March 2027: schedule it (size 0.25, fold into unit 14).

## compliance

Job: the rules the other roles must clear: permits, advertising
standards, data protection, consent, restricted categories.
Strong (8,331 lines; the advertiser permit is named in 23 files
across the packs; data protection with the unissued executive
regulations stated).

### Gap C1 (rank 17): change watch and supply chain. Size 0.5

- From 1 February 2026 every person who publishes advertising in or
  from the UAE needs an Advertiser Permit, paid or unpaid; the
  organisation must check that partners hold one; sectors including
  real estate, healthcare, finance, education and food need prior
  approval (Gulf News, 1 Feb 2026; Lexology summary; the Media
  Council page is primary, read 2026-12-10). The pack covers the
  permit; add a one-page supply-chain check (who in the chain holds
  what: creators, freelancers boosting from personal accounts,
  agencies, brands) and the fine ranges, each cited to the Council.
- The executive regulations of the data law were reported as not
  yet issued as of autumn 2026 (law firm guide, Sep 2026); the pack
  already says so. Add a dated change-watch file listing what to
  re-read and when, so the next change is a one-file edit.
- Paid placements in AI answers (unit 6) need a compliance row.

## measurement

Job: event taxonomy, UTM, tracking stack, attribution, incrementality,
test statistics, KPIs, benchmarks, consent. Held: 19 files; MMM,
Meridian and Robyn are covered; server-side and de-duplication.

### Gap M1 (rank 16): first-party data stack. Size 1

No hits for clean room, CDP, Customer Match by name; BigQuery and
Looker Studio mentioned lightly. Add `first-party-data-stack.md`:
warehouse, CRM to ad platform, Customer Match and Meta custom
audiences by hashed lists under the data law, Google's clean-room
and Amazon's, when a UAE client needs one (rarely) and what to do
otherwise; Google tag gateway; Data Manager API (held in ppc).
Sources: Google Ads Data Manager docs, Meta Conversions API docs.

## uae-market

Held: 17 files including the 2027 planner, calendars, culture,
language, platforms, buying behaviour, neighbouring markets.
Verified 2026-12-06. Strong.

### Gap U1 (rank 18): refresh and one addition. Size 0.5

Re-check the ad-reach figures each quarter (the pack's reach is
platform reported, October 2026 data). Add `retail-and-delivery-
platforms.md` (who the shopper's apps are: talabat, Careem, noon,
Amazon, Carrefour, Lulu) as the market-map input to unit 4.

## video-production, video-editing, motion-design, media-generation

Held: video-production 5,918 lines (idea, structure, capture,
sound, UGC rights, programmatic video, AI video, repurposing, live);
video-editing 5,524; motion-design 7,060; media-generation 3,698.
All dated 2026-12-06. Deep on craft. The audit of the creative group
covers their craft; here only what a performance team needs.

### Gap V1 (rank 5): performance creative at volume. Size 1

Add `performance-creative.md` to `video-production`: the concept
matrix (angle by format by hook), modular shoots (one shoot, many
hooks, bodies and end cards), batches sized for Meta's diversity
guidance, creator and partnership-ad rights (the pack has UGC
rights; add partnership and Spark-style authorisation terms and
the Advertiser Permit link), creative analytics (hold rate, hook
rate, per-concept fatigue) that feed the next batch, Arabic-first
variants, and cut-downs for connected TV and DOOH. Link
`media-generation` for generated variants and `compliance` for
AI-content disclosure. Start from Meta's Andromeda creative page
(read 2026-12-10) and platform creative best-practice pages.
Check the creative audit does not propose the same file.

## document-shapes, studio-catalogue, external

No gap found for performance. `document-shapes` holds the shapes
the performance roles sign (paid report, optimisation plan, budget
allocation, experiment plan, ranking report, lifecycle report,
landing-page spec); a new shape is needed only if units 9 or 10
introduce a deliverable (an app-growth plan; an OOH plan). Decide
when those units are briefed.

## New packs proposed

- `app-marketing` (unit 9, size 2): ASO (store listings, keywords,
  custom product pages, in-app events), Apple Ads, Google app
  campaigns, Meta app promotion, MMPs and SKAN or AdAttributionKit,
  deep links, push and in-app messaging, retention and uninstalls,
  app-store review and privacy labels; UAE app-first sectors
  (delivery, mobility, fintech, property). Holders: ppc-specialist,
  seo-specialist, crm-email-specialist, cro-specialist.
  Start from Apple's and Google Play's own documentation.
- `uae-media-buying` (unit 10, size 2): digital OOH, outdoor in
  Dubai and Abu Dhabi, connected TV and streaming, audio and radio,
  retail media off-site, press; buying routes, formats, rate-card
  ranges (dated), proof of play, measurement (brand lift,
  geo tests, call and footfall); the rules on advertising in
  public space (the permitting body for each emirate is to be
  established in the unit; do not assume one). Holders:
  performance-lead, ppc-specialist,
  marketing-strategist. Scope: digital and programmatic routes
  only unless the owner extends the scope.
