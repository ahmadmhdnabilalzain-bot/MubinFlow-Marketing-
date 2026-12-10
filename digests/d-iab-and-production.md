# Course digest D: ad operations and media production

## 1. Sources

- S1: "Digital Marketing & Media Foundations Certification Study
  Guide", IAB (Interactive Advertising Bureau) certification
  programme, 47 pages, undated; internal references and sample
  documents point to 2017-2018. Entry-level exam guide.
- S2: "Digital Media Production Technical Handbook", NWSLC with
  WorldSkills UK, 7 pages, undated (practice task cites a 2017
  festival). Competition handbook for a youth skills contest.

Note: S1 is a US, ad-operations syllabus. S2 is mostly contest
logistics and a kit list; little of it is practitioner method.
Nothing here is our credential; neither source gives us any status.

## 2. S1 digest (IAB study guide)

### 2.1 Exam shape (context only, not to be taught as ours)

- Six content areas, weighted: ecosystem 27.5%, pre-campaign 20%,
  execution 12.5%, live monitoring 13.8%, troubleshooting 15%,
  reporting 11.3%. Shows what the industry thinks an ad-ops person
  spends time on: mostly set-up, QA and fault-finding, not strategy.

### 2.2 Models and vocabulary

- Classic funnel: awareness, consideration, preference, purchase,
  loyalty, advocacy. Newer journey: non-linear, with a "purchase
  intent trigger" that jumps a person forward (a friend's post,
  say), then brand ambassador or saboteur, then repurchase or
  defection. Lesson: plan for earned and user content, not just
  campaign-led paths.
- Media types: paid (bought), owned (brand's own channels), earned
  (others endorse unprompted). "Shared" = overlap of two: paid+owned
  is promoted brand content; paid+earned is sponsored influencers;
  owned+earned is the brand asking followers to share, no reward.
- Value chain (buy side to sell side): advertiser, agency, demand
  platform (DSP), exchange, supply platform (SSP), network,
  publisher; data aggregators and third parties sit across it;
  about 20% of digital ad sales were machine-to-machine at the
  time (stale, see flags).
- Other players: ad server (hosts, serves, counts), tag manager,
  data platform (DMP), creative optimisation, rich media,
  verification, attribution, research providers.
- Five-stage workflow: request for proposal (RFP), insertion order
  (IO), creative delivery, delivery and optimisation, billing and
  collection.
- Roles: ad sales (publisher), ad buying (agency), ad operations
  (trafficking, QA, delivery), account management (client contact).
- Formats: search, display, video, social, audio, overlay. Platforms:
  print, TV, radio, out-of-home; desktop, mobile, connected TV,
  digital audio, gaming, digital out-of-home.

### 2.3 Media maths (formulas worth keeping verbatim in packs)

- CPM = cost / impressions x 1000. eCPM = total cost / served
  impressions x 1000 (the effective rate once you count what was
  really served).
- CPC = cost / clicks. CTR % = clicks / impressions x 100.
- CPA = cost / actions. CPL = cost / leads. CPI = cost / installs
  (apps only). CPCV = cost / completed views (video only).
- Each can be rearranged to cost, clicks, impressions or actions.
  Worked example: 14,000 spend over 5,000,000 impressions = 2.80
  CPM.
- Pricing models named as the three main: CPM, CPC, CPA.
- Under-delivery means budget unspent; over-delivery may breach the
  budget. Know the rate x delivery link when checking an invoice.

### 2.4 Pre-campaign steps

1. Timeline: confirm goal type first (direct response vs brand
   effect), pick KPIs that fit, list every party including third
   vendors, add time for custom work and vendors, tell everyone.
2. Inventory forecast: inputs are traffic trends, season, past
   results, competitive separation (rivals' ads kept apart),
   restrictions, targeting. Check availability against the RFP.
   Targeting types: day-parting, geo, contextual, device;
   audience: demographic, behavioural, look-alike, retargeting. If
   inventory cannot meet the ask, offer alternatives.
3. IO: the binding spend agreement, sent with standard terms. Fields:
   flight dates, campaign name, impression volume, cost type, unit
   cost, targeting and creative needs, total cost, both parties.
   Signatures from authorised people on both sides before work
   starts. Publisher then validates every field.
4. Kick-off call: agenda and IO sent ahead; never meet alone (bring
   sales rep or manager); cover assets, timeline, launch date,
   goals, brand restrictions, site tagging and limits, reporting
   cadence; recap by email with actions. Keep a reusable checklist.
5. Assets: one creative may hold several files; decide who hosts the
   tags. Advertiser-hosted tags give control and data but a break
   means downtime if the publisher must send them back.
   Publisher-hosted tags are fixed by the publisher but the
   advertiser loses flexibility. Have conversion and retargeting
   tags in place before go-live. Confirm buyer and seller use the
   same creative specs.
6. Align creative to media plan: check size, weighting, sequence,
   rotation or A/B rules, audience and spend metrics, special
   tagging; update the plan where needed.

### 2.5 Execution

- Traffic sheet: spreadsheet by placement with creative, click-
  through URL, dates, notes; a direct extension of IO and plan.
  Test every click-through URL.
- Ad server hierarchy: advertiser > campaign > site > package >
  placement > creative. Package = placements sharing schedule and
  price; a roadblock holds a page for one brand. Child items cannot
  start before the parent's start date.
- Conversions: tracked by a pixel on the advertiser's page; counted
  as post-click, or as view-through if the person saw but did not
  click, inside an agreed conversion window (varies widely).
- Tags: first-party (yours) vs third-party (vendors); most teams use
  a tag generator, not hand-written code. Debug with browser
  developer tools or a proxy such as Charles or Fiddler.
- Tag QA steps: test page; implement tag; creative loads; screenshot;
  click goes to the right page; repeat across browsers; do a test
  conversion for action campaigns; confirm impressions, clicks and
  conversion are recorded.
- Implementing: confirm receipt, upload, add macros (cache-buster,
  click tracking), add verification or surveys, preview, set
  targeting and weights, assign creative to line items, confirm,
  set live. Cache-buster = unique string so a browser does not
  reuse a cached ad; most tags lack one by default.
- Launch confirmation: status live; load in several browsers with
  screenshots; flag high-impact units (takeovers, pre-roll); pull a
  report to see both view and click calls fire (data may lag a
  day); notify all parties.

### 2.6 Live monitoring and optimisation

- Pacing = share of contracted impressions delivered so far against
  the share of time elapsed. First report as soon as data exists,
  then on a schedule (daily, weekly, monthly as agreed).
- Optimisation levers inside contract: frequency cap (for example 1
  per 24 hours raised to 2 or 3 if reach allows), loosen targeting,
  drop weak sites, change campaign priority, shift impressions
  within a package towards the placement that is delivering.
- Proposals: switch things off, move budget to better inventory,
  add sites, change targeting, extend flight. Everything is signed
  off by all parties before execution. Pull a report after each
  change to see if it worked.
- Billing and reconciliation: final delivery report, check rates,
  compare first-party and third-party counts (discrepancy report),
  compare delivery to invoice, invoice to IO, billing terms from the
  contract; decide a make-good (compensation in impressions or money
  for missed delivery) and its size.

### 2.7 Troubleshooting (diagnostic list worth reusing)

- Creative: wrong message (send a screenshot at once), broken or
  wrong click URL, no visible border (ad looks like page content),
  transparent background that blends into the page, missing
  mandatory URL on the creative.
- Tags: creative will not load; wrong dimensions or file size; if
  built by a vendor and unfixable, return for replacement.
- Delivery: pacing low or high (check plan budgets, then targeting,
  caps, dates); no data (suspect broken pixels).
- Discrepancies: two counters will never agree. Find direction, size
  and origin. Causes: time-zone cut-offs (a three-hour window
  example), no cache-buster, load-time differences, serving method.
  Know industry tolerance before escalating.
- Fraud: bots, ad stacking (ads layered in one slot), pixel stuffing
  (ads hidden in tiny frames). Use verification vendors, give
  screenshots, ask for make-goods, update blocklists.
- Targeting: wrong geography (a local event targeted nationwide
  gives clicks but no sales), wrong age gate, over-narrow stack (an
  example of male 18-24 x 20 postcodes x 4 interests leaves about
  15,000 people, so it cannot deliver).
- Benchmark examples: 100,000 impressions with 26 clicks and no
  sign-ups: doubling volume gave only 32 clicks, so fix creative
  rather than buy more. Seasonal under-delivery in December: check
  last year's curve before touching a campaign that will catch up.

### 2.8 Reporting

- Choose report type (summary, daily, by placement), frequency,
  metrics, format. Report uses: trend, brand lift, upsell, justify
  spend. Post-campaign pack: final delivery, goal-aligned
  summary, optimisation log, broken-tag effects, assets and
  screenshots, recommendations, possible presentation. Include
  third-party vendor reports (viewability, verification).

### 2.9 Standards and specs quoted

- Viewable: display 50% of pixels for 1 second; video 50% for 2
  seconds.
- Universal Ad Package: 728x90, 300x250, 160x600, 180x150.
- Rising Stars: premium rich units (billboard, filmstrip, sidekick,
  slider, portrait, pushdown). Roadblock = sole brand on a page.
- Tracking pixel = 1x1 transparent image.
- Compliance: privacy principles (notice, choice, security,
  accountability, education); self-regulation by industry bodies
  vs law; the guide points to US regulator and self-regulatory
  programmes, none relevant to UAE rules.

### 2.10 Outdated or wrong for 2026

- "About 20% of digital ad sales are programmatic": far below
  today's share; use current IAB or regional figures.
- Named vendors (several are defunct or merged: Turn, Atlas,
  MoPub, DoubleClick brands renamed, Moat, Pointroll, trading desks
  as holding-company products). Do not teach the names.
- Cookie-based retargeting, DMPs and cookie pools: third-party
  cookies, mobile ad IDs and consent rules have changed the stack;
  first-party data, consent mode and server-side tags matter now.
- Flash and "HTML5 only" creative notes; Flash is gone.
- Standard banner sizes and UAP are legacy; mobile and responsive
  units, video and CTV dominate. Rising Stars is obsolete.
- Daisy chain and waterfall: replaced by header bidding and unified
  auctions. RTB defined as demand-side-first: dated.
- Viewable thresholds are correct as MRC standard, but guide omits
  that platforms differ (the repo already lists Google's large-ad
  30% rule).
- US-only: DMA regions, FTC, the US self-regulatory programmes.
  Replace by UAE data law, advertising permits and platform policy.
- Social ranked as one format line: paid social is now the bulk of
  spend and has its own measurement rules.
- Discrepancy tolerance: guide gives no number; the common rule of
  about 10% is from elsewhere. Mark any figure [judgment].
- "Entry-level" frame: it teaches ad-ops hygiene, not attribution,
  incrementality or AI-driven buying (Performance Max, Advantage+).

## 3. S2 digest (production handbook)

- Role: producer runs a project from brief to delivery across
  pre-production, production, post-production, to time and
  budget; works from a client-led brief.
- Phase weighting in the contest: pre 30, production 40, post 30
  (judging scale 0-3 per criterion, averaged; subjective marks
  only 10% of total). Useful as a quality-gate mix: planning is
  worth as much as the edit.
- Test brief pattern (15-second viral promotion for a festival):
  deliverable is research, ideas evidence (mood boards, mind
  maps, notes), and a concept-style-content outline; brand asks
  were stylish, promote diversity, tie to the city. Teaches:
  turn a client wish list into three testable creative asks.
- Kit categories for a small shoot: main camera with two lenses
  and spare batteries, tripod, action camera and shoulder
  support, sound kit (boom, handheld recorder, lapel, XLR and
  jack cables, battery charger), storage (several cards plus a
  1 TB drive and a card reader), edit suite (computer, editing
  software, headphone amplifier, screen glare shield).
- Practice points: password-protected workstation, USB backup,
  health and safety kit, a familiarisation day before competing.
- Flags: equipment is 2017-era (older DSLR, 8 GB cards, plasma
  screen); every spec is stale. The viral idea is not a method.
  Nothing on formats, delivery specs, codecs or sound levels.

## 4. Gaps against the repo

Repo reviewed: skills/ppc-specialist, performance-lead, measurement,
marketing-analyst, platform-specs, video-production, video-editing,
media-generation. Not edited.

1. Direct-sold publisher buying workflow (RFP, media kit, insertion
   order, signed terms, flight, rate type). No pack mentions it;
   programmatic.md (ppc-specialist/playbooks) covers only DSP and
   Google display. UAE publishers sell sponsorships and takeovers
   directly. Add playbook: ppc-specialist/playbooks (new file).
2. Insertion order fields and validation checklist. Only a stray
   mention in ppc-specialist/frameworks/frequency-placements.md.
3. Traffic sheet and ad-server hierarchy (advertiser > campaign >
   site > package > placement > creative; start-date inheritance).
   Absent; ppc-specialist/checklists/pre-launch.md is platform-
   account oriented, not trafficking.
4. Tag QA procedure for third-party and ad-server tags (test page,
   cross-browser, click test, test conversion, data confirmed) and
   cache-buster. Weak: ppc-specialist/playbooks/tracking-check.md
   covers conversions, not creative or ad-server tags;
   web-developer/frameworks/performance-budget.md only names
   cache-busting.
5. Discrepancy troubleshooting between two counters (direction,
   size, origin; time-zone cut-off, load time, caching,
   serving method) and an agreed tolerance. measurement/
   data-quality-checklist.md and attribution.md cover time zone
   and currency but not ad-server vs publisher counts.
6. Make-good rules and reconciliation against an IO (final delivery
   report, rates, discrepancy report, invoice vs IO). ppc-specialist/
   frameworks/billing.md covers payment, VAT and platform invoices
   only; no make-good anywhere in skills/.
7. Pacing and under- or over-delivery diagnosis for guaranteed
   buys, with the check order (plan budget, targeting, cap, dates,
   pixel) and seasonal curve check. performance-lead/frameworks/
   allocation-and-pacing.md is budget pacing, not impression
   delivery.
8. Media-maths set is incomplete: CPL, CPI, CPCV, eCPM and the
   rearrangements (find impressions from cost and CPM, and so on).
   measurement/kpi-cost-revenue-retention.md has CPM; ppc-specialist
   has no formula sheet. A short maths card with worked examples
   would help quality-reviewer checks.
9. Fraud types by name (bots, ad stacking, pixel stuffing) with a
   response ladder (screenshots, make-good, blocklist update).
   ppc-specialist/frameworks/invalid-traffic.md exists; check it
   names these and the escalation to a publisher.
10. Kick-off call agenda and post-call recap for paid media and
    publisher campaigns. client-onboarding has intake; no
    campaign kick-off checklist with stakeholder list and
    third-party vendor lead times (check client-onboarding/ and
    project-manager/ to confirm).
11. Tag ownership decision (who hosts: advertiser or publisher)
    and its downtime trade-off. Absent from ppc-specialist/tools.md.
12. Over-narrow targeting test: multiply filters, estimate pool,
    compare to the delivery goal (the 15,000-person example).
    Partly implied by ppc-specialist/frameworks/audiences.md; no
    explicit pool-versus-goal rule.
13. Competitive separation and roadblock terms as buying clauses.
    Absent (programmatic.md covers brand safety only).
14. Post-campaign analysis pack: final delivery, goal summary,
    optimisation log, broken-tag effects, third-party vendor
    reports, recommendations. marketing-analyst and
    ppc-specialist/templates/paid-report.md cover reporting;
    verify they ask for an optimisation log and vendor reports.
15. Paid / owned / earned / shared media taxonomy and the non-
    linear journey with purchase-intent trigger. Not found in
    skills/ (no "owned media" or "earned" planning page except
    scattered). Useful for marketing-strategist and
    trend-analyst; not strictly a media pack file.
16. S2 production gaps are small: video-production already holds
    storyboards, shot lists, permits, budgets, kit and sound.
    Two soft gaps: (a) the three-phase quality-gate weighting
    (30/40/30) and a research-and-idea evidence pack with mood
    boards before concept sign-off (video-production/
    finding-the-idea.md, preproduction.md); (b) card-and-drive
    backup routine on set (offload twice before wiping; only a
    mention in capture-sound-and-voice.md and
    video-editing/export-and-delivery.md). No call-sheet file
    was found by name search; check preproduction.md.
17. Ad-ops glossary (above/below fold, price floor, passback tag,
    run-of-site, share of voice, daisy chain) as a shared look-up
    for agents reading agency or publisher paperwork. Not present.

Strongest value: items 1-7. Treat all S1 vendor names, shares and
US rules as stale; keep the method, drop the names.
