ROLE: WORKER

# Mastery build: units for the performance group

Read `mastery-build.md` first: its rules apply to every unit here.
Sizes are in units of about 150 minutes. Detail and first sources
for each unit are in the audit; read your pack's part with
`git show origin/claude/audit-performance:<file>`, where `<file>` is
`docs/research/mastery-audit-performance-1.md` (ppc, crm, seo),
`-2.md` (cro, web, performance lead) or `-3.md` (shared packs). The
list below is the contract; the audit is your starting material.
Every 2026 platform change the audit names came from trade pages:
read the platform's own page before you write it.

## Splits decided by the lead

- WhatsApp: `crm-email-specialist` owns the cost model across all
  message categories and the dated UAE rate card;
  `community-manager` owns service conversations, the AI-reply
  policy and reply design, and links to the cost model.
- Store platforms: `web-developer` writes Salla, Zid and the site
  builders; the rows for `ecommerce/store-platforms.md` go in your
  report as pointers.
- Paid placements in AI answers: `ai-search` holds the file; the
  `ppc-specialist` worker adds one summary row that links to it.

## ppc-specialist (2 units)

- Google in the AI Max era: playbook
  `ai-max-and-search-automation.md`, framework
  `automation-controls.md` (each control, its default, its risk for
  Arabic text, regulated claims and brand names), and edits to
  `google-search.md` (its advice on dynamic search ads is
  obsolete), `pmax-shopping.md`, `bidding.md`, `guardrails.md`.
  Include AI Brief, the change to budget-limited target bidding,
  manual language targeting, ads in AI Mode, and a one-page
  account-health scorecard.
- Meta in the Andromeda era: creative diversity as the targeting
  lever (replace the "3 to 6 concepts" rule), Advantage+ structure
  and the API cut-off for legacy campaigns, default-on
  enhancements and how to turn each off for a brand that cannot
  have them, fatigue by concept, incremental attribution, AI
  disclosure, instant forms against click-to-WhatsApp.
- One summary row on paid placements in AI answers, linking to
  `ai-search/paid-in-answers.md`.

## crm-email-specialist (1.5 units)

- Framework `whatsapp-cost-model.md` with a worked monthly cost in
  AED: charging by category, the October 2026 changes, entry-point
  windows, category policing, AI agents inside the window, RCS and
  SMS fallback. Rate card values read from Meta's file and dated.
  Revise `playbooks/whatsapp-marketing.md` and `uae.md`; in the same
  unit update `platform-specs/organic/whatsapp.md` and
  `platform-specs/api-limits.md` (the only other pack you may edit).
- Framework `crm-platforms-gulf.md`: Bitrix24, Salesforce, Zoho,
  HubSpot as used in the Gulf; data model, portal lead import,
  WhatsApp inside the CRM, price, UAE data-centre region.

## ecommerce (1 unit)

- Marketplace and quick-commerce advertising: Amazon Sponsored
  Brands and Display, Amazon DSP, noon ad products, talabat and
  talabat mart, Careem Quik, Carrefour and Lulu retail media; rank
  and ads, fees, closed-loop measurement against blended return,
  off-site retail media, feeds. Grow `marketplace-advertising.md`
  or split it into files.

## video-production (1 unit)

- File `performance-creative.md`: the concept matrix, modular
  shoots, batches sized for Meta's diversity guidance, partnership
  and Spark-style authorisation, creative analytics (hook rate,
  hold rate, fatigue by concept), Arabic-first variants, cut-downs
  for connected TV and screens. The creative director's
  `campaign-systems.md` holds the idea system; yours is the
  production side.

## ai-search and uae-market (1 unit, one worker)

Branch `claude/mb-ai-search-uae-market`; these two packs only.
- ai-search: `paid-in-answers.md` (ChatGPT ads, Google AI Mode and
  AI Overviews ads, Bing; markets as read, the UAE status, what a
  client does now, measurement, a compliance pointer); and the rule
  that Arabic and English visibility are reported apart.
- uae-market: `retail-and-delivery-platforms.md` (the shopper's
  apps and who owns them); re-read the quarter's reach figures and
  date them.

## industry-playbooks (1 unit)

- `lead-platforms.md` or a sector table: portal advertising for
  Property Finder, Bayut and dubizzle; auto portals; hotel
  metasearch, free booking links, the online travel agents and
  direct booking; job boards; clinic booking aggregators; CRM
  routing of portal leads with a speed rule. Link from each sector
  playbook.

## web-developer (2 units)

- GCC store platforms and builders: `salla-and-zid.md`,
  `site-builders.md` (Webflow, Framer, Wix, Squarespace, Adobe
  Commerce, BigCommerce) and a choice table in `build-choice.md`.
- `headless-and-spa.md`: rendering choices and what each does to
  crawling, tags and consent; INP causes in framework apps;
  hydration breaking pixels; edge caching; Arabic fonts and RTL in
  component libraries. Add the Google tag gateway to
  `server-side-and-dedup.md`.

## seo-specialist (1 unit)

- `youtube-and-video-seo.md`, `log-file-analysis.md` (including
  AI-crawler traffic), `programmatic-seo-guardrails.md`; and a dated
  note on the December 2026 core update if Google has posted one.

## cro-specialist (1 unit)

- Visitors from AI answers and agents (link `ai-search`), small-
  scale personalisation with a held-out control, session replay
  under the data law, the Arabic and RTL evidence base (sourced
  against practice), and a test library for wallets and
  buy-now-pay-later.

## measurement (1 unit)

- `first-party-data-stack.md`: warehouse, CRM to ad platform,
  Customer Match and custom audiences by hashed lists, clean rooms
  and when a UAE client needs one, the Google tag gateway, the Data
  Manager API.
