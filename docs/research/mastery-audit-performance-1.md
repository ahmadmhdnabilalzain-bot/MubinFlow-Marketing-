# Mastery audit, performance group: part 1, ppc, crm and seo

Read 2026-12-10. Index: `mastery-audit-performance.md`. For each
role: its job, the bar, what the pack holds, the gaps ranked, and
for each gap what to add, where, first sources, size.

Sizes: one unit is about 150 minutes. Source dates are the day read.

## 1. ppc-specialist (Paid Media Specialist)

**Job.** Plans, builds, launches, optimises and reports paid media
across Google, Meta, LinkedIn, TikTok, Snapchat and programmatic;
signs `campaign-build`, `paid-media-plan`, `paid-report`,
`assessment-paid`. Reports to the performance lead.

**The bar in 2026.** A senior at a top agency runs accounts in
the automation era: Google AI Max for Search and Performance Max
with their reporting and negatives; Meta Advantage+ with creative
as the lever; first-party signals into every platform; and tests
what the automation caused, not what it claimed.

**Held today.** 16 frameworks, 16 playbooks, Google Search, PMax and
Shopping, Demand Gen and YouTube, Meta, LinkedIn, TikTok and
Snapchat, programmatic, WhatsApp and lead forms, audit, disapproval,
break-even, incrementality, billing, API and scripts. Sources
retrieved 2026-12-06. Strong: signals (Data Manager API move is
there), PMax channel reporting is there, break-even is there.

### Gap 1.1 (rank 1): Google in the AI Max era. Unit, size 1

What is missing, confirmed by search of the pack (no hit for "AI
Max", "AI Brief" or "search term matching"):

- AI Max for Search: left beta; Dynamic Search Ads, automatically
  created assets and campaign-level broad match auto-upgrade from
  September 2026, DSA fully in February 2027. Settings: search term
  matching, text customisation, final URL expansion, brand and
  location controls; how to read its reporting; when to switch each
  off for a Gulf client (Arabic ad text, regulated claims, brand
  names, sector rules from `compliance`).
- AI Brief in AI Max (messaging, matching and audience guidance in
  words, with previews).
- Budget-limited Target CPA and Target ROAS now bid toward the
  stated target (from 17 August 2026, reported by a trade timeline;
  the Google developer blog is the primary to read). Consequence for
  the targets the pack's `break-even` framework sets.
- Manual language targeting removed from Search and the Search
  Network part of PMax from September 2026 (trade source; verify):
  matters to a bilingual Arabic and English account.
- PMax: campaign-level negatives, channel and search terms
  reporting (the pack has these), new household-income exclusions
  and campaign priority; Search campaigns for Travel and Auto with
  feeds.
- Ads in AI Mode and AI Overviews: formats in test (Conversational
  Discovery, Highlighted Answers, AI Shopping ads, May 2026 report).
- Fix in place: `playbooks/google-search.md` line 49 says to use
  dynamic search ads only on large, well-structured sites; this is
  now obsolete advice.

Add: a playbook `ai-max-and-search-automation.md`, a framework
`automation-controls.md` (what each control does, default, risk),
edits to `google-search.md`, `pmax-shopping.md`, `bidding.md`,
`guardrails.md`; worked example per template rules; sources.
Start from: blog.google/products/ads-commerce/dsa-upgrade-to-ai-max-2026
(read 2026-12-10); business.google.com/us/accelerate/announcements/
google-ads-highlights-of-2026 (read 2026-12-10); Google Ads help and
developer blog; Search Engine Land timeline.

### Gap 1.2 (rank 2): Meta in the Andromeda era. Unit, size 1

The playbook says "3 to 6 distinct concepts per ad set" and "keep
the ads small". Meta's guidance now treats creative diversity as
the targeting lever: Andromeda retrieves from many more ads at once,
near-duplicate ads collapse into one entity and compete with each
other, and Advantage+ creative enhancements come pre-selected for
Sales, Leads and App promotion.

Add: structure under Advantage+ (campaign merge of manual and
Advantage+ flows; legacy shopping and app campaigns no longer
creatable by API since 19 May 2026, per a Marketing API v25
reading; catalog ads folded into sales campaigns, Cannes 2026
announcement); Advantage+ audience as a suggestion, not a rule;
value rules; the default-on enhancements and how to turn off
overlays, touch-ups and image-to-video for a brand that cannot
have them (regulated claims, Arabic type, halal and modesty); how
many genuinely different concepts per window, how to tell two ads
apart for the system, how to read creative fatigue by concept; Meta's
incremental attribution setting; AI-disclosure rules for generated
ads; lead-ads quality (instant forms against click-to-WhatsApp).

Start from: business.meta.com/news/the-creative-advantage (read
2026-12-10); facebook.com/business/news/cannes-2026-discovery-into-
purchase; Meta Marketing API v25 changelog; Meta Business Help.
Treat adadvisor and hawky pages as pointers, not as sources.
Also: TikTok Smart+ is held (5 files); TikTok Shop has no coverage
and its UAE availability is to be established first.

### Gap 1.3: app and programmatic reach. See units 9, 10 and 14.

The pack has no app-install, Apple Ads, Microsoft Advertising,
connected TV or retail-media craft. Rank by client demand: app
marketing first (units 9), retail media second (unit 4), others last.

### Gap 1.4: a client-ready account-health score (small, inside 1.1)

A senior review of an inherited account scores structure, signals,
creative supply and waste on one page. `audit.md` is thorough; add a
one-page scorecard with weights as a template (`document-shapes`
change needed; flag to lead, no new shape if `assessment-paid`
already carries it).

## 2. crm-email-specialist (Email, CRM and Automation)

**Job.** Lifecycle maps, email and WhatsApp flows, SMS, scoring and
routing, CRM set-up, deliverability, consent, lifecycle reports;
signs `lifecycle-map`, `email-campaign`, `lifecycle-report`,
`assessment-lifecycle`.

**The bar.** At the best agencies the CRM lead owns the cost model
of WhatsApp, treats it as the main channel in the Gulf, ties CRM
stages back to ad platforms and runs speed-to-lead as a measured
service level.

**Held today.** 15 frameworks including conversions to ad platforms,
lead-source taxonomy, sales and marketing SLA, privacy duties;
playbooks for WhatsApp, SMS, deliverability, consent, lead scoring,
nurture; HubSpot, Zoho, Mailchimp and Klaviyo named. Strong.

### Gap 2.1 (rank 3): WhatsApp cost and policy, Oct 2026. Size 1

The pack says "read the current rate file each quarter" and that
click-to-WhatsApp replies open a free window of up to seven days.
It does not carry:

- Per-delivered-message charging by category (marketing, utility,
  authentication, service) since 1 July 2025.
- From 1 October 2026: 1,000 free service messages per business
  phone number each month; utility templates sent inside an open
  customer window are charged (trade readings of Meta's pricing
  page; the page itself is primary and must be read in the unit).
- Free entry-point windows (72 hours from a click-to-WhatsApp ad or
  page button) and how they interact with the monthly allowance.
- A cost model: messages by category per month, in AED, with the UAE
  rate card values read from the downloadable file and dated.
- Category policing: templates re-categorised by Meta; low-quality
  pauses; marketing-message API and Flows; AI agents inside the
  window as ordinary service messages.
- RCS and SMS fallback, with UAE sender rules from `compliance`.

Add: a framework `whatsapp-cost-model.md` and a calculator-shaped
worked example; revise `playbooks/whatsapp-marketing.md` and
`uae.md`; update `platform-specs/organic/whatsapp.md` and
`platform-specs/api-limits.md` in the same unit.
Start from: Meta's WhatsApp Business pricing page and rate card
(read each in the unit); trade pointers: watsberry.com and
kommo.com pricing posts (read 2026-12-10).

### Gap 2.2: CRMs the Gulf actually runs. Fold into unit 7, size 0.5

Bitrix24 is the usual CRM of Dubai brokerages and is named only in
`web-developer`; Salesforce and Zoho are common in developers and
mid-market. Add a `crm-platforms-gulf.md` framework: data model,
lead import from portals, WhatsApp inside the CRM, pricing and the
UAE data-centre region.

### Gap 2.3: lifecycle for app clients. See unit 9 (push, in-app).

## 3. seo-specialist

**Job.** Audits, keyword maps, on-page change sets, content briefs,
links, local, store SEO, migrations, ranking reports; signs
`seo-audit`, `keyword-map`, `seo-change-set`, `ranking-report`,
`assessment-search`.

**The bar.** A senior in 2026 treats AI answers as a first-class
surface, tracks it per language, reads server logs, handles JS
frameworks and optimises video and app listings as well as pages.

**Held today.** 16 frameworks (crawl and render, structured data,
zero-click and AI answers, other engines, Core Web Vitals,
forecasting and testing), 13 playbooks including Arabic and English,
store, local, migration, traffic drop. Core updates dated to 2026
(a November 2026 update appears in the examples). Strong. Arabizi
and transliteration appear in two files.

### Gap 3.1 (rank 12): video, logs and programmatic. Size 1

No hits in the pack for log-file analysis, programmatic SEO or
YouTube SEO beyond a mention. Add `youtube-and-video-seo.md`
(titles, chapters, captions, Shorts, Arabic titles, the
interaction with `google-data`), `log-file-analysis.md` (what bots
fetch, crawl budget, AI-crawler traffic against the access decision
in `ai-search`), `programmatic-seo-guardrails.md` (templated pages at
scale, thin-content and spam-policy limits, store and listing pages).
Start from: Google Search Central (crawl budget, spam policies,
video); YouTube Help.

### Gap 3.2: AI answers, the work side. See unit 6 (with ai-search).

### Gap 3.3: December 2026 core update. Small, inside the next edit

A December 2026 core update was announced as the search calendar
of the year closed (trade page read 2026-12-10; the Search Status
Dashboard is the primary). The traffic-drop playbook lists updates
through a December entry; confirm and keep the list current.
