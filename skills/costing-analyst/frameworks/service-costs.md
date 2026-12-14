# Service costs, full scope, dearest model

Use when the owner prices a service other than the two social
packages (LEDGER 4hm). Each section lists the tasks, the agent and
model, the runs a month or once, the tokens, the tool and data fees,
and the total in USD and AED (USD 1 = AED 3.6725, [currency](
currency-and-rounding.md)). The owner sets the prices from these
costs; this file sets none. Every run count is an **[estimate]** from
the named playbooks until the first lean-flow log replaces it.

## Method
- **Worst case**: every run at Fable 5.2, USD 8 in and 40 out per
  million [S1]. **Mix**: the 4hg models (`org/runtime.json`): Sonnet 5.5
  (a quarter of Fable) for every agent, Opus 5.5 (half) for the
  Managing Director and the three prompt writers (marked O in a row).
- **Unit runs** are the counted runs of [token counts](token-budgets.md)
  and [run counts](service-run-counts.md), tokens counted 2026-12-10,
  no cache credit. A task with no counted run takes the nearest counted
  run of the same kind, tagged [estimate].
- Pictures at Nano Banana 3 4K USD 0.113 [S35494]; GPU at L40S USD 1.09
  an hour with 20% [S6] ([rate card](rate-card.md)). Ad spend is the
  client's, never here (4hn).

## Unit runs (Fable USD; tokens in / out)
- Analyst, report 0.618 (72,544 / 944); social manager, schedule 0.453
  (52,920 / 753); calendar 0.847 (97,763 / 1,626).
- Copywriter, captions 0.863 (96,962 / 2,192); scripts and articles
  1.067 (122,436 / 2,192); Arabic editor 0.361 (42,258 / 578);
  Gulf reader 0.448 (53,145 / 578).
- Creative director review 0.580 (66,080 / 1,280); quality reviewer,
  picture 0.498 (58,494 / 741); operations cost control 0.657
  (75,767 / 1,265); account manager report 0.424 (48,878 / 822);
  strategist 0.704 (84,085 / 771).
- Graphic designer plan 0.590 (65,175 / 1,714); generation specialist,
  picture 0.651 (75,238 / 1,219).
- Web developer page build 2.060; quality check 1.093; logo runs and
  kit runs as in [run counts](service-run-counts.md) (cost only).

## New rates read 2026-12-14
OpenAI web search USD 10 per 1,000 calls plus tokens [S35495];
Perplexity web search USD 0.0025 a call [S35496]; DataForSEO Google
SERP from USD 0.0006 a SERP [S35497]. See [rate card](rate-card.md).

## 1. Search, monthly and climbing
Monthly (task: agent, model, runs x Fable unit):
- Weekly rank and AI-answer checks: analyst S, 4 x 0.618 = 2.47
- Prompt set upkeep, AR and EN: strategist S, 1 x 0.704 = 0.70
- Content brief, 8 pieces: SEO spec. S, 8 x 0.704 = 5.63
- Draft EN, 8 pieces: copywriter S, 8 x 1.067 = 8.54
- Draft AR, 8 pieces: copywriter S, 8 x 1.067 = 8.54
- Arabic edit, 8 pieces: arabic editor S, 8 x 0.361 = 2.89
- Gulf read, 8 pieces: reader S, 8 x 0.448 = 3.58
- Review, 8 pieces: creative dir. S, 8 x 0.580 = 4.64
- Image plan, 8 pieces: graphic des. O, 8 x 0.590 = 4.72
- Monthly crawl read: SEO spec. S, 1 x 0.618 = 0.62
- Fixes applied: web dev. S, 4 x 2.060 = 8.24
- Fix check: quality rev. S, 1 x 1.093 = 1.09
- Schema and entity read: SEO spec. S, 2 x 0.618 = 1.24
- Schema and entity build: web dev. S, 2 x 2.060 = 4.12
- Business Profile posts, weekly: social mgr S, 4 x 0.453 = 1.81
- Review replies, weekly: community S, 4 x 0.453 = 1.81
- Link audit and targets: SEO spec. S, 3 x 0.618 = 1.85
- Pitches and assets: copywriter S, 2 x 0.863 = 1.73
- Monthly re-plan: strategist S, 1 x 0.704 = 0.70
- Monthly report: analyst S, 1 x 0.618 = 0.62
- Client report: account mgr S, 1 x 0.424 = 0.42
- AI-answer and rank queries (below): USD 24.83
- 8 hero pictures, Nano Banana 3 4K, 4 gens: USD 3.62
- Monthly Claude: Fable 65.97; mix 17.67; fees 28.45.
One-off (task: agent, model, runs x Fable unit):
- Baseline audit, six reads: SEO spec. S, 6 x 0.618 = 3.71
- Prompt set, 40 prompts AR+EN: strategist S, 2 x 0.704 = 1.41
- Keyword and content gap: strategist S, 3 x 0.704 = 2.11
- Entity, schema, crawler access: web dev. S, 4 x 2.060 = 8.24
- Profile audit and fix plan: SEO spec. S, 2 x 0.618 = 1.24
- First plan: strategist S, 1 x 0.704 = 0.70
- Review: creative dir. S, 1 x 0.580 = 0.58
- Baseline query run, once: USD 24.83
- One-off Claude: Fable 17.99; mix 4.50; fees 24.83.
- **Monthly total**: Fable worst case USD 94.42 (AED 347); 4hg mix USD 46.12
  (AED 169).
- **One-off**: Fable USD 42.82 (AED 157); mix USD 29.33 (AED 108).
- Queries: 40 prompts x 4 weeks = 160 a month per engine. ChatGPT 10.56 (web
  search USD 10 per 1,000 [S35495] plus 3,000 in and 800 out at USD 8/40);
  Perplexity 9.36 (USD 0.0025 a search [S35496]); Gemini 4.48 (grounding free
  under 5,000 a month [S5]); Google AI Overviews and AI Mode 0.19 and 100 rank
  keywords weekly 0.24 (DataForSEO USD 0.0006 a SERP [S35497], the starting
  price, AI add-on `[unverified]`).
- Files: seo-specialist `first-90-days`, `monitoring-report`, `link-building`,
  `local-seo`; ai-search `measurement`; web-developer. All run counts
  [estimate].

## 2. Scheduling, one subscription a client
Monthly (task: agent, model, runs x Fable unit):
- Month grid: social mgr S, 1 x 0.847 = 0.85
- Queue a piece to all platforms, 16 pieces: social mgr S, 16 x 0.453 = 7.25
- Failed-post retries, about 10%: social mgr S, 2 x 0.453 = 0.91
- Daily monitor of the queue: operations S, 30 x 0.200 = 6.00
- Per-platform timing review: analyst S, 1 x 0.618 = 0.62
- Posted against planned: analyst S, 1 x 0.618 = 0.62
- Zernio, 5 accounts x USD 6, no free credit, no band: USD 30.00
- Monthly Claude: Fable 16.24; mix 4.06; fees 30.00.
One-off (task: agent, model, runs x Fable unit):
- Connect accounts, five platforms: social mgr S, 5 x 0.453 = 2.27
- Test post each platform: social mgr S, 5 x 0.453 = 2.27
- Timing set-up, Asia/Dubai: social mgr S, 1 x 0.847 = 0.85
- Alerts and webhooks check: operations S, 1 x 0.657 = 0.66
- One-off Claude: Fable 6.03; mix 1.51; fees 0.00.
- **Monthly total**: Fable worst case USD 46.24 (AED 170); 4hg mix USD 34.06
  (AED 125).
- **One-off**: Fable USD 6.03 (AED 22); mix USD 1.51 (AED 6).
- Zernio [S23]: the full per-account price of the 3 to 10 band, USD 6 an
  account a month; X left out; no ad account. Posts unlimited, no per-post
  fee. The free two and lower bands are the workspace's, not counted
  ([pricing](../../zernio/pricing-and-cost.md)).
- Daily monitor: a short run, USD 0.20 Fable [estimate]; 16 pieces a month
  [estimate]. Files: zernio pack, `playbook-schedule-a-month`,
  `errors-and-retries`, `connect-flow`.

## 3. Logo and identity, a project
One-off (task: agent, model, runs x Fable unit):
- Discovery: open the job, read the field: logo des. S, 1 x 0.833 = 0.83
- Write concepts: logo des. S, 1 x 0.540 = 0.54
- Five routes, vectors, Arabic lettering: logo des. S, 5 x 0.946 = 4.73
- Exploration images, plan: graphic des. O, 2 x 0.590 = 1.18
- Exploration images, prompts: gen. spec. O, 2 x 0.651 = 1.30
- Test sheet, two routes shown: logo des. S, 2 x 0.411 = 0.82
- Mock-ups and presentation: logo des. S, 2 x 0.499 = 1.00
- Two refinement rounds: logo des. S, 2 x 0.338 = 0.68
- Refinement checks: quality rev. S, 2 x 0.498 = 1.00
- Arabic and Gulf read: AE and reader S, 2 x 0.809 = 1.62
- Review of routes and rounds: creative dir. S, 3 x 0.580 = 1.74
- Accept and build the system: logo des. S, 1 x 0.337 = 0.34
- Palette, contrast checks: logo des. S, 2 x 0.618 = 1.24
- Type pairing, licence check: logo des. S, 2 x 0.618 = 1.24
- Grid, imagery direction, icons: graphic des. O, 3 x 0.590 = 1.77
- Imagery and icon prompts: gen. spec. O, 2 x 0.651 = 1.30
- Guidelines book, full: logo des. S, 4 x 0.435 = 1.74
- Templates: card, stationery, invoice, signature: kit des. S, 1 x 2.464 = 2.46
- Motion logo, plan and checks: film editor S, 2 x 0.453 = 0.91
- Clash search, similar marks: analyst S, 2 x 0.618 = 1.24
- Hand over: logo des. S, 1 x 0.389 = 0.39
- Pictures: 5 routes x 4, 6 mock-ups, 20 imagery and icons x 0.113: USD 5.65
- Motion logo render, 150 frames x 5 s x 2 passes, L40S +20%: USD 0.55
- One-off Claude: Fable 28.05; mix 8.40; fees 6.20.
- **One-off**: Fable USD 34.25 (AED 126); mix USD 14.60 (AED 54).
- All of it is one-off: a project, no monthly part. Routes use the counted
  `build three` run (0.946) as 0.946 each, a heavy estimate.
- Files: logo-designer playbooks `logo-method`, `build-two-routes`,
  `present-the-routes`, `run-the-one-revision`, `short-guidelines`;
  business-kit-designer; costing `service-run-counts`. [estimate]

## 4. Paid ads management, about 20 live ads a month
Monthly (task: agent, model, runs x Fable unit):
- Daily monitoring, Meta, TikTok, Google: paid media S, 30 x 0.300 = 9.00
- Dashboard with comparisons, weekly: analyst S, 4 x 0.618 = 2.47
- Adjustments every 3 to 4 days: paid media S, 8 x 0.618 = 4.94
- Per-ad set-up: objective, targeting, placements, link, UTM: paid media S, 20
  x 0.500 = 10.00
- A/B variant copy, 2 a ad: copywriter S, 20 x 0.863 = 17.26
- Arabic edit of variants: arabic editor S, 10 x 0.361 = 3.61
- Creative variants, plan: graphic des. O, 10 x 0.590 = 5.90
- Creative variants, prompts: gen. spec. O, 10 x 0.651 = 6.51
- Creative check: quality rev. S, 10 x 0.498 = 4.98
- Tracking health, weekly: paid media S, 4 x 0.618 = 2.47
- Weekly report: account mgr S, 4 x 0.424 = 1.70
- Monthly report and review: analyst S, 1 x 1.198 = 1.20
- 40 variant pictures, Nano Banana 3 4K, 1 gen each: USD 4.52
- Ad-platform reporting APIs: USD 0.00
- Monthly Claude: Fable 70.04; mix 20.61; fees 4.52.
One-off (task: agent, model, runs x Fable unit):
- Account set-up, pixels, conversions: paid media S, 4 x 0.618 = 2.47
- Tracking tags built: web dev. S, 2 x 2.060 = 4.12
- Paid-media plan: paid media S, 2 x 0.704 = 1.41
- Policy and verification, UAE: paid media S, 1 x 0.618 = 0.62
- Review: creative dir. S, 1 x 0.580 = 0.58
- One-off Claude: Fable 9.20; mix 2.30; fees 0.00.
- **Monthly total**: Fable worst case USD 74.56 (AED 274); 4hg mix USD 25.13
  (AED 92).
- **One-off**: Fable USD 9.20 (AED 34); mix USD 2.30 (AED 8).
- Ad spend is the client's own budget, paid by the client to the platform
  (LEDGER 4hn): never in the cost or the price. The reporting APIs of Meta,
  TikTok and Google carry no fee [unverified, not read]. The per-ad and daily
  runs are shorter than a counted run: USD 0.50 and 0.30 Fable [estimate].
- Files: ppc-specialist playbooks `optimisation`, `testing`, `tracking-check`,
  `meta-campaign-build`, `tiktok-campaign-build`, `google-ads-build`,
  `paid-media-plan`. All run counts [estimate].

## 5. Community management, comments and DMs daily
Monthly (task: agent, model, runs x Fable unit):
- Shift triage and replies, daily: community S, 30 x 0.453 = 13.59
- Reply drafts in Arabic and English: arabic editor S, 30 x 0.361 = 10.83
- Gulf read of sensitive items: reader S, 8 x 0.448 = 3.58
- Hand-ups and complaints: creative dir. S, 4 x 0.580 = 2.32
- Log and measure, weekly: analyst S, 4 x 0.453 = 1.81
- Monthly report: analyst S, 1 x 0.618 = 0.62
- Zernio inbox and comments meter, rate not read: USD 0.00
- Monthly Claude: Fable 32.75; mix 8.19; fees 0.00.
One-off (task: agent, model, runs x Fable unit):
- Community rules and reply sets: community S, 3 x 0.863 = 2.59
- Arabic edit of reply sets: arabic editor S, 2 x 0.361 = 0.72
- Filter test and set-up: quality rev. S, 1 x 0.498 = 0.50
- One-off Claude: Fable 3.81; mix 0.95; fees 0.00.
- **Monthly total**: Fable worst case USD 32.75 (AED 120); 4hg mix USD 8.19
  (AED 30).
- **One-off**: Fable USD 3.81 (AED 14); mix USD 0.95 (AED 3).
- Not in either content package (4hi lists posts, carousels and reels; the
  agency replies to comments only if the client says yes, 4gj): a separate
  service at this cost.
- Zernio's Inbox meter is not priced in the pack
  ([pricing](../../zernio/pricing-and-cost.md)): `[unverified]`, read before
  use. Files: community-manager `triage-the-shift`, `write-community-rules`,
  `log-and-measure`. [estimate]

## 6a. Website, per site
One-off (task: agent, model, runs x Fable unit):
- Fixed to the job: scope, UX, hero, hand-off, QA, notes, bilingual: web dev.
  S, 1 x 5.985 = 5.99
- Per page: build, copy AR+EN, review (5 pages): web dev. S, 5 x 3.732 = 18.66
- 5 hero stills, Nano Banana 3 4K: USD 0.57
- One-off Claude: Fable 24.64; mix 6.16; fees 0.57.
- **One-off**: Fable USD 25.21 (AED 93); mix USD 6.73 (AED 25).
- From `service-run-counts` (Fable, counted 2026-12-11). Monthly upkeep,
  hosting, updates and security are not described in the web-developer pack:
  missing scope, not costed. The client's domain and host are never a line.

## 6b. Email and WhatsApp, monthly
Monthly (task: agent, model, runs x Fable unit):
- Campaign build, 4 email: crm specialist S, 4 x 0.618 = 2.47
- Campaign copy EN and AR, 4: copywriter S, 8 x 0.863 = 6.90
- Arabic edit and Gulf read, 4: arabic editor S, 4 x 0.809 = 3.24
- WhatsApp broadcasts, 4: crm specialist S, 4 x 0.453 = 1.81
- Nurture flow upkeep: crm specialist S, 2 x 0.618 = 1.24
- Send checks, consent, deliverability: quality rev. S, 4 x 0.498 = 1.99
- Report: analyst S, 1 x 0.618 = 0.62
- Monthly Claude: Fable 18.27; mix 4.57; fees 0.00.
One-off (task: agent, model, runs x Fable unit):
- Lifecycle map, flows and consent set-up: crm specialist S, 6 x 0.618 = 3.71
- Templates, 6: graphic des. O, 6 x 0.590 = 3.54
- One-off Claude: Fable 7.25; mix 2.70; fees 0.00.
- **Monthly total**: Fable worst case USD 18.27 (AED 67); 4hg mix USD 4.57
  (AED 17).
- **One-off**: Fable USD 7.25 (AED 27); mix USD 2.70 (AED 10).
- Fees not on the card, read before use: the sending platform and WhatsApp
  Business conversation fees (the pack names no price). Costed without them;
  the sheet is incomplete until they are read. Files: crm-email-specialist
  `email-campaign`, `whatsapp-marketing`, `lead-nurture-renewal`. [estimate]

## Totals, USD (AED at 3.6725)
| Service | Month, Fable | Month, mix | Once, Fable | Once, mix |
|---|---|---|---|---|
| 1 Search | 94.42 | 46.12 | 42.82 | 29.33 |
| 2 Scheduling | 46.24 | 34.06 | 6.03 | 1.51 |
| 3 Logo and identity | - | - | 34.25 | 14.60 |
| 4 Paid ads | 74.56 | 25.13 | 9.20 | 2.30 |
| 5 Community | 32.75 | 8.19 | 3.81 | 0.95 |
| 6a Website | - | - | 25.21 | 6.73 |
| 6b Email, WhatsApp | 18.27 | 4.57 | 7.25 | 2.70 |
