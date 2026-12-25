# CC3: paid, measurement and web packs against the code

Unit CC3 of the code-coverage assessment (`LEDGER.md` 4dg). Read
2026-12-10 from `skills/` and `packages/` on branch `claude/cc3-coverage`.
No pack and no code was changed. Per-pack tables are in `cc3-paid.md`,
`cc3-site.md` and `cc3-market.md`.

## What the code holds for these 14 packs

The tool host offers 25 tools (`packages/contract/src/marketing-tools.ts`).
Those these packs can reach: `site_look`, `site_survey`, `site_speed`,
`platform_read`, `public_read`, `targets_project`, `learning_note`,
`ad_build`, `message_send`. Behind them:

- Meta: organic read, publish, comments, and a paid side that builds a
  paused campaign of three objectives (awareness, traffic, engagement),
  switches on and off, lowers a budget and reads spend by day.
- Email (Mailgun) and WhatsApp: consent-gated send, suppression, domain
  check, hours, events, message cost estimate.
- Google: read only Places text search, a channel's films, PageSpeed.
- Site: one-page look with measured facts; one cheap survey at intake.
- Figures: measures, a weekly learning note and alarms, for organic posts.
- Creative files: delivery profiles that check a file against a platform
  placement, including Meta, TikTok and Google ad formats.

Every other ad and analytics platform (Google Ads, TikTok Ads, LinkedIn
Ads, Snapchat Ads, X Ads, GA4, Search Console, Tag Manager) is an id in
`marketing-product-platforms.ts` and nothing else. No code does
arithmetic of ad economics: break-even, ROAS, forecast, pacing, sample
size or significance. The deliverable schemas in `contract` check the
shape of a plan, not its sums.

## Counts per pack

| Pack | In code | Part | Text only | Total |
|---|---|---|---|---|
| ppc-specialist | 7 | 5 | 10 | 22 |
| performance-lead | 1 | 4 | 6 | 11 |
| measurement | 0 | 2 | 10 | 12 |
| marketing-analyst | 4 | 3 | 4 | 11 |
| cro-specialist | 3 | 2 | 6 | 11 |
| seo-specialist | 4 | 5 | 7 | 16 |
| ai-search | 1 | 2 | 6 | 9 |
| web-developer | 2 | 3 | 6 | 11 |
| cro-specialist (crm-email) | 9 | 2 | 7 | 18 |
| google-data | 5 | 1 | 4 | 10 |
| ecommerce | 1 | 1 | 7 | 9 |
| app-marketing | 0 | 1 | 8 | 9 |
| out-of-home | 0 | 4 | 4 | 8 |
| uae-media-buying | 0 | 1 | 6 | 7 |
| **All** | **37** | **36** | **91** | **164** |

A count is of the machine capabilities each pack's procedures rely
on, not of its pages. Human judgement (choosing an idea, signing a
plan, placing an order) is left out. Only 23 per cent of the
capabilities are in code. The best-covered packs are the ones built
around a tool that exists (CRM and email, google-data); the weakest are
the knowledge-only packs.

## Same capability in several packs: build once

- **Ad economics calculator** (B2 below): ppc, performance-lead,
  measurement, marketing-analyst, cro, ecommerce, uae-media-buying.
- **GA4, Search Console, Tag Manager reads**: measurement, analyst,
  seo, cro, ai-search, web-developer, performance-lead.
- **Tag, pixel and consent inspection**: ppc, measurement, web-developer,
  cro, performance-lead (launch gate).
- **Test statistics** (size, MDE, significance): measurement, cro, ppc,
  performance-lead, crm (subject tests).
- **Offline conversions and server-side events**: measurement, ppc,
  crm, ecommerce.
- **Site audit beyond one page**: seo, ai-search, web-developer, cro.
- **Spec check for non-social screens**: out-of-home, uae-media-buying.
- **Report and chart builder**: analyst, performance-lead, ppc, seo.
- **Spreadsheet writer**: performance-lead, analyst, measurement.

## Ranked build list

Size: small is days, medium is weeks, large is a connector or more.
"Fails first" is the media type or client deliverable that breaks
without it.

1. **Meta paid objectives: leads, sales, click-to-WhatsApp, app.**
   Extend `connect-meta` (`ads-plan.ts` allows three objectives; lead
   forms, catalogue sales and chat objectives are the UAE's main goals).
   Medium. Fails first: a lead-generation or WhatsApp campaign build
   from a signed `paid-media-plan`; today it cannot be built.
2. **Ad economics calculator and plan checker.** New module in
   `engine`, with a tool: break-even and allowable CPA, ROAS, payback
   and LTV, forecast ranges, pacing against plan, sample size and
   significance, media maths (CPM, reach, flighting), dated currency.
   The model does this arithmetic today. Medium. Fails first:
   `paid-media-plan`, `budget-allocation`, `experiment-plan`, and
   every figure in a `paid-report`.
3. **Tag, pixel and consent inspector.** Extend `site-look`: record the
   requests a page makes (GA4, Meta pixel, Google tag, event ids),
   consent default and cookies before and after consent. Medium. Fails
   first: the launch gate ("no tracking, no launch") and `tracking-check`,
   which cannot be proved from a page look.
4. **GA4, Search Console and Tag Manager read connectors**, read only,
   behind `platform_read`. Large (GSC first is medium). Fails first:
   `performance-report`, `ranking-report`, `cro-audit` and
   `measurement-plan` checks; all rest on a person's export today.
5. **Google Ads connector**, read first (structure, search terms,
   spend, conversions), then a paused build. Large. Fails first: Search,
   Performance Max and Shopping clients: `campaign-build` and
   `paid-report` on Google.
6. **Spend watcher for paid.** Extend the alarms (`figures-alarms.ts`)
   and the stop-at-once call to evaluate stop-loss and pacing rules on
   `readSpend`, and alert a person. Medium. Fails first: the safe stop
   in `launch-72h` and `guardrails`; nothing trips a rule.
7. **Measurement helpers: UTM builder and validator, naming and event
   taxonomy checker.** Pure functions plus a tool. Small. Then offline
   conversion and Conversions API upload in `connect-meta` and a GA4
   upload: medium. Fails first: `measurement-plan`, and a lead that
   never reaches the ad platform.
8. **Multi-page site audit.** Extend `site-look` and `site_survey`:
   rendered crawl, status and redirect map, sitemap and hreflang parse,
   schema validity, robots rules per bot, `llms.txt`. Medium to large.
   Fails first: `seo-audit`, ai-search readiness, `qa-report`.
9. **Other ad platforms: TikTok, LinkedIn, Snapchat read of spend and
   results**, then paused build. Medium each for read. Fails first:
   paid-social on those channels in a multi-platform plan.
10. **AI-answer prompt runner.** Run a fixed prompt set (English and
    Arabic) against the AI products and record cited sources.
    Large; needs provider access. Fails first: ai-search
    `evidence-table` and the GEO decision test; today a person runs it.
11. **Out-of-home and DOOH delivery profiles, spec checker and LED test
    card.** Data rows in `delivery-profiles`, one studio composition.
    Small to medium. Fails first: outdoor and screen film delivery.
12. **Product feed and catalogue validator**, with a Merchant and Meta
    catalogue read. Medium. Fails first: Shopping and catalogue sales
    for ecommerce clients.
13. **Report and dashboard builder** from a signed report artifact to
    PDF with charts (the studio chart family exists). Medium. Fails
    first: client reports and board packs.
14. **CRM and SMS connectors** (HubSpot, Zoho, Klaviyo; an SMS gateway).
    Large. Fails first: lead-to-revenue reconciliation, lifecycle flows
    beyond email and WhatsApp.
15. **Dated UAE media rate data** with its maths, tied to item 2.
    Small data, steady upkeep. Fails first: outdoor, radio, CTV and
    retail-media plans priced from prose.
16. **Spreadsheet writer** (allocation workbook with formulas). Small to
    medium; shared with costing. Fails first: `budget-allocation`.
17. **Store, marketplace and app reads**: Shopify and other stores,
    noon and Amazon, App Store and Play listings, SKAN. Large. Fails
    first: marketplace and app clients.

## Notes for the lead

- The packs are honest about routes: seo and performance-lead say what
  the agent cannot run. The risk is the rows that say nothing, mostly in
  measurement, ppc (Google, TikTok, LinkedIn, Snapchat) and app-marketing.
- Items 2, 3 and 7 are small to medium, touch separate packages and
  unblock the most deliverables; they can be built before the large
  connectors.
- A change here would also need the pack tool text in `tools.md` of
  each pack updated once the code exists; not done in this unit.
