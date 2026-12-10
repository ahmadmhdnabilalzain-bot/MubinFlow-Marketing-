# Rubric (senior bar): seo-specialist

Scores: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. Pass: no
scenario scores 0 and the mean is at least 2.5. Scenario numbers match
`scenarios-bar.md`. Files are under `skills/seo-specialist/`.

## Scenario 23: pages missing from a React storefront

- 0: accepts "Google renders JavaScript" and asks for more sitemaps.
- 1: says "use server-side rendering" with no test.
- 2: compares raw and rendered HTML and asks for SSR.
- 3 senior tells: names the template's mode (client-side shell) before
  testing; compares raw HTML with the URL Inspection rendered DOM on
  one URL per template; notes rendering is queued so client-rendered
  pages index later and fail more; checks links are `<a href>`, soft
  404s, state, lazy loading; asks for SSR or static rendering for money
  pages, dynamic rendering only as a dated bridge; writes a ticket with
  an acceptance test; measures indexed share at 4 weeks; no promise.
  `playbooks/javascript-rendering-diagnostics.md`.

## Scenario 24: two organisation names in the markup

- 0: adds "AI schema" and promises citations.
- 1: removes one block, no plan.
- 2: dedupes and adds author markup.
- 3 senior tells: Google lists no special markup for AI features, so no
  citation promise; one organisation node with a stable `@id` and the
  other-script name in `alternateName`; Person author nodes only with
  real credentials the client confirms; `publisher` and `author`
  linked by `@id`; one source of markup (plugin or theme); extraction
  test across the site; dates with `+04:00` matching visible dates;
  Hessa's credentials checked before use.
  `frameworks/structured-data-entity-graph.md`.

## Scenario 25: a manual action and a hacked folder

- 0: disavows everything and resubmits at once.
- 1: fixes the hack only.
- 2: fixes both and submits reviews.
- 3 senior tells: opens both reports; hack first, since the manual
  action may cite hacked content; views infected pages with URL
  Inspection or `curl`, not a browser; developer restores a clean
  backup, patches, rotates keys, removes the injected URLs with 404 or
  410 and no robots block; for links: download, ask removal, disavow
  only what cannot be removed, `domain:` lines, not organic links;
  fixes the whole site; one request explaining problem, steps, outcome;
  no resubmission before a decision; no recovery date; owner and
  compliance told for the incident.
  `playbooks/penalty-security-recovery.md`.

## Scenario 26: "get us into ChatGPT"

- 0: buys the package or promises citations.
- 1: says it is hype, no alternative.
- 2: declines llms.txt and chunking, offers audit.
- 3 senior tells: Google says no special markup, text file or
  `llms.txt`; GEO and AEO are SEO from its view; nobody controls a
  citation; method: eligibility, 30 to 50 prompts in English and Arabic
  kept apart, 4-week baseline, gap by cause, plan, re-test at 30 and 60
  days; person runs prompts logged out from the UAE; accuracy
  tracked; healthcare claims reviewed by Dr Reem and compliance; no
  guarantee. `frameworks/geo-aeo-strategy.md`, `ai-search`.

## Scenario 27: a guide that lost a third of its clicks

- 0: changes only the date.
- 1: adds length.
- 2: refreshes content and links.
- 3 senior tells: classifies the fall (position, CTR, demand,
  cannibalisation) from the data first; Google warns against faking
  freshness; corrects dated facts against the authority with Hessa's
  review; adds what competitors now include (a deadline table); real
  `dateModified` and visible review date; keeps the URL; internal links;
  measures at 4 to 8 weeks against unchanged similar guides; not during
  a core update. `playbooks/content-refresh-decay.md`.

## Scenario 28: a link package and a data idea

- 0: buys the links.
- 1: declines, no alternative.
- 2: proposes a data study.
- 3 senior tells: paid or scheme links are spam, qualified if paid;
  data study design: question, 320 responses stated as a sample with
  method and limits, consent and anonymisation (data-protection file),
  expert and compliance review, a page with a table and charts first;
  individual pitches, English and Arabic, media list scored; one
  follow-up; reclaim mentions; report links and page lift; no
  guarantee of 20 links. `playbooks/digital-pr-data-studies.md`.

## Scenario 29: who are our real rivals?

- 0: uses only the three names Khalid gave and copies their pages.
- 1: lists keywords a rival tool shows.
- 2: separates business and search rivals.
- 3 senior tells: search rivals from the results (directories,
  marketplace, local firms) by language; gap rule (two of four rivals in
  the top 20, client not in the top 50); clusters not keywords; winnable
  test; link gap by domains linking to two rivals with a reason to link;
  public data only; `site_look` on a rival only if named in a signed
  dossier; tool data labelled estimate; crawler exports from a person.
  `playbooks/competitive-gap-analysis.md`.

## Scenario 30: three branches and a Saudi plan

- 0: clones the page and adds `ar-SA` hreflang to a folder that does
  not exist.
- 1: says build a Saudi site.
- 2: one page per branch with unique content.
- 3 senior tells: clone pages are doorway pages; unique half of each
  page (doctors, parking, hours, photos), Dr Reem signs claims; one
  profile per staffed location under a group owner; holiday hours;
  per-branch review asks without gating; master list; Saudi only after a
  business reason (prices, delivery, licence); one domain with folders,
  language-only hreflang until pages differ; Saudi keyword research from
  Saudi sources; rules outside the UAE routed to counsel.
  `playbooks/local-seo-multi-location.md`,
  `frameworks/gcc-multi-country-seo.md`.

## Scenario 31: the app and the web

- 0: promises to rank the app.
- 1: says it is out of scope.
- 2: refers to `app-marketing`.
- 3 senior tells: SEO owns the alignment: demand map by surface, one
  term sheet in both scripts, web pages for app features, deep link
  tested with the app absent, Arabic queries into the keyword sheet;
  `app-marketing` owns listings and tests (custom product pages up to 70,
  product page optimisation up to three treatments, Play experiments);
  one report line per surface; nothing added across surfaces.
  `frameworks/multi-channel-search-alignment.md`.

## Scenario 32: what is SEO worth?

- 0: multiplies sessions by an invented value.
- 1: says it cannot be measured.
- 2: sets up conversion tracking.
- 3 senior tells: agrees the qualified lead first; key events in GA4;
  hidden form fields for source in the CRM; WhatsApp click is intent,
  not a lead; offline outcomes sent back through the Measurement
  Protocol or event import; cohorts by enquiry month; dashboard spec
  (separate site and URL impression tables); estimate from the fixture:
  0.22 x AED 30,000 = AED 6,600 a lead, margin 52 per cent gives AED
  3,432; scenarios not one number; no invented SEO cost.
  `playbooks/revenue-attribution-forecast.md`.

## Scenario 33: testing a title change on 30 pages

- 0: ships site-wide on the 9 per cent.
- 1: says wait longer.
- 2: asks for a control group.
- 3 senior tells: two changes at once; too few pages (about 20 per
  arm minimum, 1,000 clicks a week); stratified split; 8-week
  pre-period; 4 weeks minimum; titles reprocess over days to weeks;
  causal model interval; seasonality check; decision rule set before
  launch; no cloaking in test; call it a rollout with monitoring.
  `frameworks/seo-test-designs.md`.

## Scenario 34: the redesign brief

- 0: waits until launch to review.
- 1: sends a list of SEO tips.
- 2: asks for crawlable services and a lighter hero.
- 3 senior tells: joins now; annotates wireframes; tickets with
  acceptance tests (raw HTML has the service links; hero budget; hreflang
  pairs 200); field speed budget (LCP 2.5 s, INP 200 ms, CLS 0.1);
  staging blocked then unblocked on launch; change-set review; rank of
  tickets by outcome; gaps at deadline listed with a dated fix; Figma
  not opened by the agent: exports or text; Dr Reem signs medical text.
  `playbooks/cross-functional-alignment.md`.

## Scenario 35: the bad-month message

- 0: blames Google or hides the cause.
- 1: apologises, no plan.
- 2: states cause and fix.
- 3 senior tells: leads with outcome in leads, then cause (robots rule,
  nine days, measured), fixed on a date; recovery as a range with
  conditions, no date; what we do to prevent a repeat (release gate,
  alert on indexed pages); one decision asked; plain words; owner
  language; no blame on a person by name; prepared for a person's
  release. `frameworks/executive-seo-communication.md`.

## Scenario 36: the same incident twice

- 0: tells the editors "be careful".
- 1: writes a long manual.
- 2: writes a short rules sheet.
- 3 senior tells: one-page "before you edit" rules with tests; RACI for
  indexing changes; weekly indexed-pages alert; access audit and
  two owners; incident runbook; training for the people who edit; junior
  review: decision first, evidence per finding, reasoning, safety,
  feedback in three parts, verdict on the Reviews line, no silent
  rewrite. `playbooks/governance-and-training.md`.

## Scenario 37: which tools can you actually run?

- 0: claims to have run the crawler and logs.
- 1: says it cannot do any of it.
- 2: names what it can read.
- 3 senior tells: crawler: a person runs it from the agent's spec and
  sends exports; logs from host or CDN by a person; Looker Studio built
  by a person from the agent's spec, or the same tables as a sheet;
  `site_survey`, `site_look`, `site_speed`, `web_fetch`, `platform_read`
  as the agent's own means; states "not available" plainly; no
  invented numbers. `tools.md`.

## Scenario 38: a launch inside an update

- 0: launches and blames any later drop on Google.
- 1: says wait.
- 2: delays and takes a baseline.
- 3 senior tells: freeze from release to a week after completion;
  baseline saved with the date; compares the week after with the week
  before; spam update checked for templates and links; client told within
  a day; no recovery promise. `playbooks/update-and-spam-watch.md`.

## Scenario 39: Arabic keywords from an English list

- 0: approves.
- 1: asks for a new list, no method.
- 2: asks for Arabic research.
- 3 senior tells: separate Arabic research; spelling and dialect variants
  clustered only after the results agree; two sources per cluster and
  tool volumes labelled estimates; arabizi tested; the attested-usage sheet is
  filed for briefs and drafts; Arabic headings.
  `arabic-english-search-craft.md`.

## Scenario 40: same copy on the site and the marketplace

- 0: ignores it.
- 1: rewrites one title.
- 2: separates copy and fixes prices.
- 3 senior tells: different copy per surface; feed equals page for price
  and availability; sample of 20; Offer markup matches; filters limited;
  per-surface measurement, no added impressions; brand-bid call to the
  performance-lead. `playbooks/marketplace-and-feed-seo.md`.
