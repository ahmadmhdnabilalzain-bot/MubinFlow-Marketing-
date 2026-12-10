# CC3 part 2: site, search and lifecycle packs

Unit CC3, read 2026-12-10. Packs here: cro-specialist, seo-specialist,
ai-search, web-developer, crm-email-specialist. Shortcuts and status
words are as in `cc3-paid.md`. Extra shortcuts, under `packages/`:
GB = connect-gbp, MK = marketing/src/marketing/services.

What the product can do on a site today: `site_look` (one page, with
measured facts: title, headings, links, forms, buttons, picture alt,
structured-data types, canonical, robots mark, hreflang, sitemap and
robots.txt existence, weight, timing, console errors, fonts, colours;
`SL/src/facts.ts`), `site_survey` (pages read once at intake;
`MK/survey.ts`; `MT/survey.test.ts`) and `site_speed` (lab and field
figures; `CG/src/pagespeed.ts`; `MT/p1-speed.test.ts`). It cannot
type, log in, send a form, run a crawl at scale or run a script.

## cro-specialist (11 capabilities: 3 in, 2 part, 6 text)

| Capability | Status | File or gap |
|---|---|---|
| Look at page, forms, buttons | IN | SL/src/facts.ts; SL/tests/look.test |
| Page speed, lab and field | IN | CG/src/pagespeed.ts; pagespeed.test |
| | | MT/p1-speed.test.ts |
| Read the site once, all pages | IN | MK/survey.ts; MT/survey.test.ts |
| Accessibility checks | PART | alt text and form labels only; no |
| | | contrast, focus or screen-reader test |
| Phone, WhatsApp link and form | PART | SL lists links and forms; no |
| function check | | submit (SL never types) |
| GA4 funnel and event reads | TEXT | `google-analytics` id only |
| Heatmaps, recordings read | TEXT | no adapter; pack says export |
| A/B platform: set up, read | TEXT | none |
| Test sizing and significance | TEXT | test-statistics.md; no code |
| Survey run and read | TEXT | none |
| Spam and fake-form detection | TEXT | none |

## seo-specialist (16 capabilities: 4 in, 5 part, 7 text)

The pack says it plainly: the crawler, rank, keyword and backlink
tools are "not available to the agent" (`tools.md`, last section).

| Capability | Status | File or gap |
|---|---|---|
| On-page facts of one page | IN | SL/src/facts.ts, measure.ts |
| Site read: text, headings, links | IN | MK/survey.ts; MT/survey.test.ts |
| Page speed | IN | CG/src/pagespeed.ts |
| Business Profile: read, reviews, | IN | GB/src/read.ts, reviews.ts, |
| post | | publish.ts; GB/tests/*.test.ts |
| Crawl at scale, rendered | PART | `site_survey` is bounded and |
| | | cheap-read; no rendered crawl |
| Schema validation | PART | SL counts blocks and types; no |
| | | validity or eligibility check |
| Sitemap and hreflang check | PART | existence and tags only; no |
| | | parse, no cross-page return check |
| Redirects, status codes | PART | one status per page look only |
| Ranking report render | PART | CT art-ranking-report; chart only |
| Search Console read | TEXT | `search-console` id only |
| GA4 and tag manager read | TEXT | ids only |
| Rank tracking | TEXT | no provider |
| Keyword volume and difficulty | TEXT | no provider |
| Backlink data | TEXT | no provider |
| Log-file analysis | TEXT | log-file-analysis.md |
| Bing and IndexNow submit | TEXT | none |

## ai-search (9 capabilities: 1 in, 2 part, 6 text)

| Capability | Status | File or gap |
|---|---|---|
| Read the site once | IN | MK/survey.ts; MT/survey.test.ts |
| Crawler access: robots rules | PART | SL reports robots.txt exists and the |
| for AI bots | | page robots mark; no parse per bot |
| Entity and structured-data check | PART | SL structured-data types; no |
| | | entity or `sameAs` graph read |
| Prompt-set run across AI | TEXT | none; measurement.md says no |
| products, record citations | | tool shows the full picture |
| Arabic prompt sets run | TEXT | arabic-prompt-sets.md |
| AI referral traffic in analytics | TEXT | no GA4 read |
| Bing AI performance read | TEXT | none |
| Third-party citation tracking | TEXT | none |
| `llms.txt`, agent-readiness test | TEXT | no check; SL stops at robots |

## web-developer (11 capabilities: 2 in, 3 part, 6 text)

| Capability | Status | File or gap |
|---|---|---|
| Look at page and measured facts | IN | SL; SL/tests/look.test.ts |
| Page speed | IN | CG/src/pagespeed.ts; MT/p1-speed.test |
| Tag, consent and data-layer QA | PART | SL console errors and forms; no |
| | | network events, no consent state |
| Accessibility check | PART | as under CRO |
| Landing-page spec and build record | PART | CT art-landing-page-spec and |
| | | art-landing-page-build hold the |
| | | record; nothing builds the page |
| Build or edit a client site | TEXT | no site builder, no CMS adapter |
| Deploy, staging, preview link | TEXT | none (apps/web is our own site) |
| DNS and certificate check | TEXT | none |
| Form to CRM pipeline test | TEXT | SL never submits |
| GA4 and tag manager config | TEXT | ids only; pack says spec only |
| Core Web Vitals regression watch | TEXT | one reading; no schedule |

## crm-email-specialist (18 capabilities: 9 in, 2 part, 7 text)

The best-covered pack in this unit: `message_send` is a real tool.

| Capability | Status | File or gap |
|---|---|---|
| Send email, own domain | IN | CE/src/send.ts, mailgun.ts; CE/tests/ |
| | | rules.test.ts, proof.test.ts |
| Consent read before each send | IN | CE/src/consent.ts; rules.test.ts |
| Suppression and unsubscribe | IN | CE/src/suppress.ts, unsub.ts |
| Domain check: SPF, DKIM, DMARC | IN | CE/src/domain.ts; rules.test.ts |
| Send-hours rule, Gulf time | IN | CE/src/hours.ts; rules.test.ts |
| Delivery events read | IN | CE/src/events.ts; proof.test.ts |
| WhatsApp template send | IN | CW/src/send.ts, templates.ts; |
| | | CW/tests/proof.test.ts |
| WhatsApp reply in 24-hour window | IN | CW/src/rules.ts; CW/tests/edges.test |
| WhatsApp message cost estimate | IN | CW/src/estimate.ts |
| Send-time choice for email | PART | `hour_to_post` is social only |
| List hygiene and segments | PART | suppression lists only; no |
| | | segment builder or scoring |
| CRM connector: HubSpot, Zoho | TEXT | none |
| Mailchimp, Klaviyo, Braze | TEXT | none |
| SMS gateway, sender ID | TEXT | `sms` is a word in rules only |
| DM automation (Instagram) | TEXT | CM replies to comments only |
| Lifecycle journey build in tool | TEXT | CT art-lifecycle-map is a plan |
| Subject and send A/B stats | TEXT | no code |
| Inbox and spam-placement test | TEXT | none |
