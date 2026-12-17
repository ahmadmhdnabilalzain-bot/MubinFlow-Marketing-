# Service costs, full scope, dearest model

Use when a service other than the two social packages is quoted (LEDGER
4hm). The owner's fixed prices (4ho, 4hq) are in the last section here and
in section 6a; they replace the cost-based price. Each section lists the tasks,
the agent and model, the runs a month or once, the tokens, the tool and
data fees, and the total in USD and AED (USD 1 = AED 3.6725, [currency](
currency-and-rounding.md)). The owner sets the prices; this file only
shows the margin. Every run count is an **[estimate]** from the named
playbooks until the first lean-flow log replaces it.

The scope of every priced service is listed in `org/service-scope.json`;
a service without a full-scope cost section fails `tools/prices.test.mjs`.

## Method
- **Worst case**: every run at Fable 5.2, USD 8 in and 40 out per
  million [S1]. **Mix**: the 4hg models (`org/runtime.json`): Sonnet 5.5
  (a quarter of Fable) for every agent, Opus 5.5 (half) for the
  Managing Director and the three prompt writers (marked O in a row).
- **Rework** (lead, 4hm "never simplify"): every quality-gated task
  (marked *, anything a reviewer or checker can return) takes x1.5
  runs [estimate], shown as its own line in each section so the base
  and the rework are both visible. Image tries are counted as images.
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
SERP from USD 0.0006 a SERP [S35497]; Resend Pro USD 20 a month for
50,000 emails [S35498]; WhatsApp UAE per message, marketing 0.0576
[S35499], reference only (not offered, 4ho); Zernio Inbox 10,000
messages included [S23].
See [rate card](rate-card.md).

Sections 4 to 6b (6b not offered, 4hq) are in
[service costs, part 2](service-costs-2.md).

## 1. Search, monthly and climbing
Monthly (task: agent, model, runs x Fable unit; * is quality-gated):
- Weekly rank and AI-answer analysis: analyst S, 4 x 0.618 = 2.47
- Prompt set upkeep, 50 prompts AR+EN: strategist S, 1 x 0.704 = 0.70
- Monthly rank data, 200 keywords: analyst S, 1 x 0.618 = 0.62
- Monthly competitor-gap run: SEO spec. S, 1 x 0.618 = 0.62
- 8 pieces: brief: SEO spec. S, 8 x 0.704 = 5.63
- 8 pieces: English draft*: copywriter S, 8 x 1.067 = 8.54
- 8 pieces: Arabic version*: copywriter S, 8 x 1.067 = 8.54
- 8 pieces: Arabic edit*: arabic editor S, 8 x 0.361 = 2.89
- 8 pieces: Gulf read*: reader S, 8 x 0.448 = 3.58
- 8 pieces: review*: creative dir. S, 8 x 0.580 = 4.64
- 8 pieces: publish and schema*: web dev. S, 8 x 2.060 = 16.48
- 8 pieces: image plan*: graphic des. O, 8 x 0.590 = 4.72
- Monthly crawl read: SEO spec. S, 1 x 0.618 = 0.62
- Fixes applied*: web dev. S, 4 x 2.060 = 8.24
- Fix check*: quality rev. S, 1 x 1.093 = 1.09
- Schema and entity read: SEO spec. S, 2 x 0.618 = 1.24
- Schema and entity build*: web dev. S, 2 x 2.060 = 4.12
- Business Profile posts, weekly: social mgr S, 4 x 0.453 = 1.81
- Review replies, weekly: community S, 4 x 0.453 = 1.81
- Link audit and targets: SEO spec. S, 3 x 0.618 = 1.85
- Pitches and assets*: copywriter S, 2 x 0.863 = 1.73
- Monthly re-plan: strategist S, 1 x 0.704 = 0.70
- Monthly report: analyst S, 1 x 0.618 = 0.62
- Client report: account mgr S, 1 x 0.424 = 0.42
- Monthly base: Fable 83.69; mix 22.10.
- Monthly rework, x1.5 runs on the * tasks [estimate]: Fable 32.28; mix 8.66.
- AI-answer and rank queries (below): USD 31.22
- 8 hero pictures x 4 tries, Nano Banana 3 4K: USD 3.62
- Monthly Claude with rework: Fable 115.97; mix 30.76; fees 34.84.
One-off (task: agent, model, runs x Fable unit; * is quality-gated):
- Baseline audit, six reads: SEO spec. S, 6 x 0.618 = 3.71
- Prompt set, 50 prompts AR+EN: strategist S, 2 x 0.704 = 1.41
- Keyword and content gap: strategist S, 3 x 0.704 = 2.11
- Entity, schema, crawler access*: web dev. S, 4 x 2.060 = 8.24
- Profile audit and fix plan: SEO spec. S, 2 x 0.618 = 1.24
- First plan: strategist S, 1 x 0.704 = 0.70
- Review*: creative dir. S, 1 x 0.580 = 0.58
- One-off base: Fable 17.99; mix 4.50.
- One-off rework, x1.5 runs on the * tasks [estimate]: Fable 4.41; mix 1.10.
- Baseline query run, once: USD 31.22
- One-off Claude with rework: Fable 22.40; mix 5.60; fees 31.22.
- **Monthly total**: Fable worst case USD 150.80 (AED 554); 4hg mix USD 65.60
  (AED 241).
- **One-off**: Fable USD 53.62 (AED 197); mix USD 36.82 (AED 135).
- Queries: 50 prompts x 4 engines x 4 weeks = 800 a month. ChatGPT 13.20 (web
  search USD 10 per 1,000 [S35495] plus 3,000 in and 800 out at USD 8/40);
  Perplexity 11.70 (USD 0.0025 a search [S35496]); Gemini 5.60 (grounding free
  under 5,000 a month [S5]); Google AI Overviews and AI Mode 0.24; weekly rank
  data for 200 keywords 0.48 (DataForSEO USD 0.0006 a SERP [S35497], the
  starting price, AI add-on `[unverified]`).
- Files: seo-specialist `first-90-days`, `monitoring-report`, `link-building`,
  `local-seo`; ai-search `measurement`; web-developer. All run counts
  [estimate].

## 2. Scheduling, one subscription a client
Monthly (task: agent, model, runs x Fable unit; * is quality-gated):
- Month grid: social mgr S, 1 x 0.847 = 0.85
- Queue a piece to all platforms, 16 pieces*: social mgr S, 16 x 0.453 = 7.25
- Failed-post retries, about 10%: social mgr S, 2 x 0.453 = 0.91
- Daily monitor of the queue: operations S, 30 x 0.200 = 6.00
- Per-platform timing review: analyst S, 1 x 0.618 = 0.62
- Posted against planned: analyst S, 1 x 0.618 = 0.62
- Monthly base: Fable 16.24; mix 4.06.
- Monthly rework, x1.5 runs on the * tasks [estimate]: Fable 3.62; mix 0.91.
- Zernio, 5 accounts x USD 6, no free credit, no band: USD 30.00
- Monthly Claude with rework: Fable 19.86; mix 4.97; fees 30.00.
One-off (task: agent, model, runs x Fable unit; * is quality-gated):
- Connect accounts, five platforms*: social mgr S, 5 x 0.453 = 2.27
- Test post each platform*: social mgr S, 5 x 0.453 = 2.27
- Timing set-up, Asia/Dubai: social mgr S, 1 x 0.847 = 0.85
- Alerts and webhooks check*: operations S, 1 x 0.657 = 0.66
- One-off base: Fable 6.03; mix 1.51.
- One-off rework, x1.5 runs on the * tasks [estimate]: Fable 2.59; mix 0.65.
- One-off Claude with rework: Fable 8.63; mix 2.16; fees 0.00.
- **Monthly total**: Fable worst case USD 49.86 (AED 183); 4hg mix USD 34.97
  (AED 128).
- **One-off**: Fable USD 8.63 (AED 32); mix USD 2.16 (AED 8).
- Zernio [S23]: the full per-account price of the 3 to 10 band, USD 6 an
  account a month; X left out; no ad account. Posts unlimited, no per-post
  fee. The free two and lower bands are the workspace's, not counted
  ([pricing](../../zernio/pricing-and-cost.md)).
- Daily monitor: a short run, USD 0.20 Fable [estimate]; 16 pieces a month
  [estimate]. Files: zernio pack, `playbook-schedule-a-month`,
  `errors-and-retries`, `connect-flow`.

## 3. Logo and identity, a project
One-off (task: agent, model, runs x Fable unit; * is quality-gated):
- Discovery: open the job, read the field: logo des. S, 1 x 0.833 = 0.83
- Write concepts: logo des. S, 1 x 0.540 = 0.54
- Five routes, vectors, Arabic lettering*: logo des. S, 5 x 0.946 = 4.73
- Exploration images: plan, 1 a route*: graphic des. O, 5 x 0.590 = 2.95
- Exploration images: prompts, 1 a route*: gen. spec. O, 5 x 0.651 = 3.25
- Test sheet, two routes shown*: logo des. S, 2 x 0.411 = 0.82
- Mock-ups and presentation, 1 a route*: logo des. S, 5 x 0.499 = 2.50
- Mock-up prompts, 1 a route*: gen. spec. O, 5 x 0.651 = 3.25
- Two refinement rounds*: logo des. S, 2 x 0.338 = 0.68
- Refinement prompts, 2 rounds*: gen. spec. O, 2 x 0.651 = 1.30
- Refinement checks*: quality rev. S, 2 x 0.498 = 1.00
- Arabic and Gulf read*: AE and reader S, 2 x 0.809 = 1.62
- Review of routes and rounds*: creative dir. S, 3 x 0.580 = 1.74
- Accept and build the system: logo des. S, 1 x 0.337 = 0.34
- Palette, contrast checks: logo des. S, 2 x 0.618 = 1.24
- Type pairing, licence check: logo des. S, 2 x 0.618 = 1.24
- Grid and imagery direction*: graphic des. O, 3 x 0.590 = 1.77
- Icon set 24 and imagery 20: prompts*: gen. spec. O, 4 x 0.651 = 2.60
- Guidelines book, 8 chapters, 40 pages: write*: logo des. S, 8 x 0.435 = 3.48
- Guidelines book: page plan per chapter*: graphic des. O, 8 x 0.590 = 4.72
- Guidelines book: Arabic edit per chapter*: arabic editor S, 8 x 0.361 = 2.89
- Guidelines book: Gulf read per chapter*: reader S, 8 x 0.448 = 3.58
- Guidelines book: review per chapter*: creative dir. S, 8 x 0.580 = 4.64
- Templates, 10 (card, stationery, invoice, signature, 6 more)*: kit des. S,
  10 x 0.566 = 5.66
- Motion logo, plan and checks*: film editor S, 2 x 0.453 = 0.91
- Clash search, similar marks: analyst S, 2 x 0.618 = 1.24
- Hand over: logo des. S, 1 x 0.389 = 0.39
- One-off base: Fable 59.90; mix 19.94.
- One-off rework, x1.5 runs on the * tasks [estimate]: Fable 27.05; mix 9.24.
- Exploration images 5 x 20 = 100: USD 11.30
- Mock-ups 5 routes x 6 x 4 tries = 120: USD 13.56
- Refinement 2 rounds x 8 x 4 tries = 64: USD 7.23
- Icon set 24 x 3 tries = 72: USD 8.14
- Imagery 20 x 4 tries = 80: USD 9.04
- Template pictures 10 x 4 tries = 40: USD 4.52
- Motion logo render, 150 frames x 5 s x 2 passes, L40S +20%: USD 0.55
- Clash search, 200 web searches, Perplexity: USD 0.50
- One-off Claude with rework: Fable 86.94; mix 29.18; fees 54.83.
- Logo alone: Fable USD 141.78 (AED 521); mix USD 84.01 (AED 309).
- **One-off, whole package** (logo, 3 card drafts, stamp): Fable USD
  157.97 (AED 580); mix USD 88.40 (AED 325).
- Cards and stamp, inside the logo package (4ht, 4hu, 4hv; * is
  quality-gated; unit runs from [run counts](service-run-counts.md)):
- Open the kit job, cards and stamp: kit des. S, 1 x 0.567 = 0.57
- Card questions, licence, QR link, confirm gate: kit des. S,
  1 x 0.371 = 0.37
- Find the direction: kit des. S, 1 x 0.969 = 0.97
- Card drafts, 3, both faces*: kit des. S, 3 x 1.016 = 3.05
- Finished card, both faces*: kit des. S, 1 x 1.016 = 1.02
- Stamp artwork, blue and black*: kit des. S, 2 x 0.368 = 0.74
- Arabic edit and Gulf read, card and stamp*: AE and reader S,
  2 x 0.809 = 1.62
- Print hand-off files: kit des. S, 1 x 0.482 = 0.48
- Editable sources: kit des. S, 1 x 0.490 = 0.49
- Card proof, QR scan test, stamp check*: quality rev. S,
  2 x 0.498 = 1.00
- Review of cards and stamp*: creative dir. S, 2 x 0.580 = 1.16
- Cards and stamp base: Fable 11.45; mix 2.86.
- Cards and stamp rework, x1.5 on the * tasks [estimate]: Fable 4.29;
  mix 1.07.
- Pictures, worst case 4 stills (3 drafts, 1 finished) at 0.113: USD
  0.45. The files are vectors; the print itself is the client's.
- Cards and stamp: Fable USD 16.19 (AED 59); mix USD 4.39 (AED 16).
- All one-off: a project, no monthly part. The 5 route builds use the counted
  `build three` run (0.946) each. Templates use the mean of the counted kit
  runs, 0.566 [estimate]. Images are Nano Banana 3 4K at 0.113 [S35494], the
  tries counted as images.
- Files: logo-designer `logo-method`, `build-two-routes`,
  `present-the-routes`, `run-the-one-revision`, `short-guidelines`;
  business-kit-designer; costing `service-run-counts`. [estimate]

## Totals, USD (AED at 3.6725); old (report 6) in brackets
| Service | Month, Fable | Month, mix | Once, Fable | Once, mix |
|---|---|---|---|---|
| 1 Search | 150.80 (94.42) | 65.60 (46.12) | 53.62 (42.82) | 36.82 (29.33) |
| 2 Scheduling | 49.86 (46.24) | 34.97 (34.06) | 8.63 (6.03) | 2.16 (1.51) |
| 3 Logo package | - (-) | - (-) | 157.97 (34.25) | 88.40 (14.60) |
| 4 Paid ads | 178.88 (74.56) | 72.49 (25.13) | 11.55 (9.20) | 2.89 (2.30) |
| 5 Community | 64.05 (32.75) | 16.09 (8.19) | 5.71 (3.81) | 1.43 (0.95) |
| 6a Website | - (-) | - (-) | 141.00 (39.23) | 36.95 (11.50) |
| 6b Email, ref. | 43.76 (284.73) | 25.95 (264.87) | 10.87 | 4.05 |

6b is reference only: email is not offered (4hq), WhatsApp left out (4ho).

## Prices, margin and flag (LEDGER 4ho, 4hq), plain AED, no VAT
Cost is the Fable worst case; the mix is shown beside it. Margin is price
minus cost, and % is margin over price. **Flag** to the Managing Director
when cost passes half the price, as 4hj does for the packages.
| Service | Price | Cost, Fable | Margin, % | Cost, mix | Margin, % | Flag |
|---|---|---|---|---|---|---|
| SEO and GEO, a month | 1,500 | 554 | 946, 63.1 | 241 | 1,259, 83.9 | no |
| Scheduling, a month | 800 | 183 | 617, 77.1 | 128 | 672, 84.0 | no |
| Ads and replies, month | 3,000 | 892 | 2,108, 70.3 | 325 | 2,675, 89.2 | no |
| Logo package, once | 1,500 | 580 | 920, 61.3 | 325 | 1,175, 78.3 | no |
| Website, once | 2,000 | 518 | 1,482, 74.1 | 136 | 1,864, 93.2 | no |
| Hosting, a year (lean) | 500 | 220 | 280, 56.0 | 220 | 280, 56.0 | no |
- Logo package (4ho, 4ht, 4hu): the one price covers the logo, three
  business card drafts with one finished card (both faces) and the
  company stamp in blue and black. Half the price is AED 750: cost is
  under it on both bases, **no flag**.
- Ads with replies (4hq) is sections 4 + 5 as one service: USD 242.93 a
  month at worst case, the Zernio inbox meter included: 10,000 outbound
  messages a month free per team, then USD 1 per 10,000 [S14624]. At a
  worst case of 1,000 replies a month it is USD 0.10 a client; the
  free 10,000 is the team's, not each client's. Comment and DM replies
  are included, never sold alone, and have no price line. Email and
  WhatsApp are not offered.
  The earlier 4ho split (2,500 + 800 + 1,000, bundle 4,300) is replaced.
- Search: no set-up fee (4ho). Set-up costs once, uncharged: search AED
  197, scheduling 32, ads with replies 63.
- Hosting (4hs): only if the agency hosts, AED 500 a year on the lean
  plan (Workers Paid, AED 18 a month): cost AED 220 a year, margin AED
  280 (56%), no flag. A site that needs the Pro plan costs about AED
  1,102 a year: quoted on its own line, never sold at AED 500. The
  domain is the client's cost. See section 6a for the sources.
