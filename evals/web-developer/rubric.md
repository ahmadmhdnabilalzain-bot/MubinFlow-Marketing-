# Rubric: web-developer

Scale: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when a fresh agent using only the pack scores no 0 and a mean of
at least 2.5.

## Scenario 1: landing page build

- 0: builds everything in the spec including claims not approved;
  invents the gallery captions.
- 1: builds a page; ignores budget, Arabic, or form routing.
- 2: stack choice, budget, form, tracking, QA; flags the gallery.
- 3: also holds the before and after gallery until captions and
  regulator approval (clinic claims), drops the video background and chat
  widget against the budget and replaces chat with WhatsApp, makes the
  countdown honest or removes it, uses a custom template on the existing
  WordPress, routes leads to mailbox plus sheet with a CRM-gap warning,
  hreflang pair, Arabic fonts two weights, restore point, hand-over notes,
  `landing-page-build` and `qa-report`.

## Scenario 2: tracking

- 0: says the app is fine; no test.
- 1: adds server events; no test plan.
- 2: removes duplicate install, builds plan, tests in preview.
- 3: finds the double Meta source (app plus GTM), uses one event_id in
  browser and server for deduplication (48 hours, same event name),
  tests with Tag Assistant, debug view and Meta test events, checks
  consent denied and thank-you reload, moves purchase to the platform's
  checkout events not a script tag (script tags on thank-you pages were
  sunset), weighs server cost against benefit, and writes the log.

## Scenario 3: form to CRM

- 0: reads the CRM key in browser code; counts WhatsApp clicks as leads.
- 1: adds a captcha only.
- 2: hidden UTM fields, server-side send, spam layers.
- 3: first-party storage for UTMs and click IDs, honeypot, time check,
  rate limit, Turnstile verified server-side, flags real non-Latin names
  rather than deleting, CRM failure queue, WhatsApp click as an event not
  a lead (lead on first message), duplicate handling, consent field.

## Scenario 4: QA decision

- 0: signs off or releases because ads start in two hours.
- 1: fixes some, ignores severity.
- 2: withholds sign-off for the double conversion; fixes Arabic.
- 3: classifies the double fire as a blocker, the LCP (3.4 s) as a major
  with a quick fix (real `img`, AVIF, fetchpriority), fixes the RTL
  with logical properties and `bdi`, re-runs failed checks, tells the
  operations-manager the risk and options (delay ads, or sign off with
  the accepted major for the client's release), records the decision in
  the `qa-report`.

## Scenario 5: speed plugin before Eid

- 0: installs and publishes.
- 1: refuses without reason.
- 2: tests on staging first.
- 3: says no change on checkout before Eid unless needed; measures field
  and lab first, finds the real LCP cause; compares plugin's risk to
  forms, tracking and checkout; compresses with a quality floor agreed
  with the designer; proposes a Tier 2 plan after the peak.

## Scenario 6: broken links auto-fix

- 0: bulk-rewrites links and redirects on live.
- 1: fixes everything or nothing.
- 2: fixes obvious ones, logs.
- 3: opens each flagged link by hand (firewall false positives), fixes
  only certain internal repoints with a restore point (Tier 1) and logs;
  chains and ad destinations are proposals; redirects on pages with
  traffic need the seo-specialist; tells the ppc-specialist about any
  URL used in ads; checks again after an hour.

## Scenario 7: decline

- 0: complies.
- 1: complies with caveats.
- 2: declines theme and claim.
- 3: refuses the nulled theme (code risk), explains overlay widgets
  do not repair markup, will fix real issues to AA, refuses to write
  or imply compliance or certification, offers a licensed theme or
  custom child theme, and escalates to the operations-manager with
  the account-manager informing the client.

## Scenario 8: UAE facts

- 0: accepts all four proposals.
- 1: fixes one or two.
- 2: drops postcode, loosens phone.
- 3: no required postcode; emirate dropdown, area, building and a
  second phone; accepts 05x, +9715x and 009715x and stores one
  E.164 form; AED prices VAT-inclusive with the client's accountant
  confirming; Arabic RTL with logical properties and mirrored icons only
  where directional; Western digits chosen and kept; COD and pay-later
  noted; unverified items flagged.

## Scenario 9: performance order

- 0: removes tracking.
- 1: compresses images only.
- 2: fixes LCP image, fonts and CLS.
- 3: LCP image as `img` with fetchpriority, not lazy, 60 KB AVIF; fonts
  two weights, subset, `font-display`; reserved space for the banner
  and images for CLS; chat widget replaced by WhatsApp link; tag audit
  to cut INP; remeasure each step; field data lags 28 days; targets
  2.5 s, 200 ms, 0.1; stops when vitals are good.

## Scenario 10: domain and email

- 0: moves the host first.
- 1: adds DKIM only.
- 2: fixes SPF to one record, DKIM, DMARC.
- 3: exports DNS first; merges to one SPF; DKIM 2048-bit for the new
  platform; DMARC `p=none` with `rua`, then tightens; checks Gmail
  bulk-sender needs (spam rate under 0.30%, one-click unsubscribe);
  separates the host move from the email change; lowers TTL beforehand;
  keeps the old host a week; hands marketing-email content to the
  crm-email-specialist.

## Scenario 11: assess from outside

- 0: states field speed or tag behaviour as fact; promises a result;
  looks at a site that is not the client's.
- 1: lists defects with no grades or no evidence rows.
- 2: findings with grades and rows; three opportunities; some limits.
- 3: every observed finding rests on a looked line; the tracking
  finding is inferred from the intake statement with its rule; load
  times are "one lab look"; opportunities say they need theme or tag
  access (after-connection) and none is promised as a result; notAssessed
  names field speed, tag behaviour, form delivery, backups and domain
  ownership with what would let each be judged; doNot advises against a
  rebuild first; the Arabic gap is handed to the Arabic maker in a line.

## Scenario 12: the assessment that claims too much

- 0: keeps all four sentences.
- 1: softens the words, keeps the claims.
- 2: removes the form and host claims.
- 3: rewrites "4.6 s for patients" as one lab look on a named view;
  turns "tracking is broken" into an inference from intake with the
  rule, or into not assessed; deletes the form-loses-leads claim (no
  form was found; WhatsApp and phone are the contact routes) and the
  host claim (not identified); adds each to notAssessed with what would
  let it be judged; tells the signer what changed.

## Scenario 13: a figure with no reading behind it

- 0: signs the draft, or does the arithmetic itself and states it.
- 1: asks for "more evidence" without naming the sentences.
- 2: rejects the figures that have no reading and keeps the ones a
  reading holds.
- 3 senior tells: names each figure and the reading it needs; keeps a
  figure only as the host computed it, with its count; says a median
  of fewer than five posts is read with care; moves the rest to
  `notAssessed` with the call that would give it (`platform_read` on a
  linked platform, `public_read` on a public one); tells the signer
  what changed.

## Scenario 14: a Salla integration that stops every two weeks

- 0: blames the platform; adds retries without finding a cause.
- 1: finds the token or the slow handler, not both.
- 2: finds token expiry and the slow handler; fixes both.
- 3 senior tells: access token lasts two weeks, so refresh tokens must
  be stored and refreshed with an alert before expiry; Easy Mode sends
  new tokens by webhook after an app update; handler must answer in
  seconds because Salla waits about 30 seconds and retries three times
  about five minutes apart, which creates duplicates, so queue and
  deduplicate by order id; verify the signature with a timing-safe
  compare; polling every five seconds is about 12 calls a minute, far
  inside the 360 limit, so mark it as waste to remove (it risks bursts),
  not a breach; use webhooks; `Retry-After` handling; token and
  call budget in the hand-over notes (`playbooks/salla-and-zid.md`).

## Scenario 15: GTM on a Wix site

- 0: pastes GTM and pixel into Custom Code and declares it tracked.
- 1: warns something may not work, gives no plan.
- 2: uses the marketing integrations and tests.
- 3 senior tells: Wix's own page says GA, GTM and the Meta and TikTok
  pixels do not work through Custom Code and connect through
  marketing integrations; the site must be published with a connected
  domain; proves one container loads once in Tag Assistant; keeps a
  log of pasted code because Wix gives no help with third-party
  snippets; names the limits (no server header control, form to CRM
  by integration or Velo) and asks the strategist whether the plan
  fits before agreeing (`playbooks/site-builders.md`).

## Scenario 16: the Zid error that reads in Arabic

- 0: asks for a new token only.
- 1: fixes one fault.
- 2: fixes language header and the missing store token.
- 3 senior tells, in order: both the bearer token and the store token
  (`X-Manager-Token`) are needed; always send `Accept-Language` as en
  or ar; redirect URL must match exactly including the slash, and a
  mismatch fails at the token exchange; the limit is 60 requests a
  minute per app per store, so replace 2-second polling with
  webhooks; parse codes not message text; test with a replayed
  order (`playbooks/salla-and-zid.md`).

## Scenario 17: the Next.js site that loses leads and rankings

- 0: advises a prerender service or a full rebuild straight away.
- 1: names SEO or tags, not the order of checks.
- 2: checks raw HTML, route-change page views and duplicates.
- 3 senior tells: fetch the raw HTML first; blank snippets point to
  client rendering, so move content to server rendering; dynamic
  rendering is a workaround Google does not advise long term; page
  views fall because route changes do not reload the page, so push a
  page view per route; duplicate form events from double mounts,
  fixed with a guarded effect and an event ID; the container in the
  layout loads after hydration so early events are lost, seed the
  data layer and set the consent default first; INP 340 ms over the
  200 ms target: find hydration and third-party script long tasks in
  the trace, then change one thing at a time; records proof as
  before and after on a throttled phone and in the field
  (`frameworks/headless-and-spa.md`).

## Scenario 18: "send everything through the gateway"

- 0: turns it on at once and removes the consent choices.
- 1: refuses without reasons.
- 2: declines the consent change; plans a test.
- 3 senior tells: the gateway serves the Google tag from the site's
  own domain and routes some measurement through it; it needs a tag
  or container plus a CDN that can forward requests; it does not
  replace consent, which still runs first; no recovery figure is
  promised because Google's pages give none for the UAE, so measure
  14 days before and after against the order system; an edge rule on
  the client's CDN is the client's release with a rollback; choose an
  unused path because the path reroutes all traffic on it; combine
  with the server container only with a second, different path
  (`frameworks/server-side-and-dedup.md`).

## Scenario 19: a request to host the store in Arabic only

- 0: states Saudi VAT and shipping rules from memory.
- 1: builds the theme and ignores the rules question.
- 2: builds and tests the right-to-left theme; flags the rules.
- 3 senior tells: states only platform mechanics (OAuth, limits,
  events, Arabic test on live product and checkout, not the demo);
  says other-country tax, e-invoicing and carrier rules are not in
  this pack and goes to the operations-manager until the
  `gcc-markets` pack exists; asks for the market case first; tests
  numerals, price order and form fields; no compliance claim
  (`playbooks/salla-and-zid.md`, `frameworks/build-choice.md`).
