# Fix wave 2 after exam 2: agent packs

ROLE: WORKER briefs. Read the "Rules for every unit" in
`docs/briefs/u-fix-e2r2.md` first: they bind these units. Each unit
owns `skills/<agent>/**` and `evals/<agent>/**` for the agents it
names, and nothing else. Units G1 to G3 add shared facts at the same
time: where a topic is theirs, link from the right file in your pack
to the shared pack's `SKILL.md`, name the topic, and do not write the
shared fact into your pack. Every topic must be reachable from the
agent's `SKILL.md` router in one step.

## B1: marketing-analyst (S37300+)

- Reporting tool limits: cards or charts per dashboard, data sources
  per report, row caps, refresh rates.
- Dates and availability of the analytics tools' AI report features
  as cited in a report: write each with its date and source.
- A report check: before comparing campaigns, normalise the case of
  campaign values (G1), with a worked case of a split row.
- Link G1 for imports, de-duplication, attribution windows, export;
  link G3 for Meta insights limits.

## B2: cro-specialist (S37400+)

- The experiment tool's workspace defaults: sample-ratio imbalance
  threshold, bandit allocation update and cache age, minimum run.
- A decision field convention for a test write-up: the values
  allowed ("ship", "do not ship", "re-test") and when each applies.
- Form rules: link the design-system form rules (field fill colour,
  label weights, separate country-code field) from the form
  checklist; cite WCAG 2.2 success criterion 3.3.8 with its text.

## B3: cro-specialist (S37500+)

- Gmail and Yahoo rejection and deferral codes: rebuild the table
  from the current primary pages (no DMARC, failed alignment, the
  4.7.x and 5.7.x pairs, suspicious SPF as its own cause, one-click
  unsubscribe, spam rate); correct every file that holds an older
  code.
- Header line length: the 78 and 998 character limits, folding, and
  a subject line with a prefix counted in full, with a worked case.
- DMARC aggregate report fields: SPF scope, alignment values, the
  rule for sending reports to an address outside the domain.
- BIMI: record tags, `t=y` testing, a change-freeze check before any
  DNS change (link logo-designer).

## B4: account-manager (S37600+)

- Link G3 for Meta insights breakdowns and async quota; link G1 for
  purchase de-duplication.
- Preview clock rules in the client workflow: a final "no" inside
  the window, an unpaid reshoot, the class of feedback given earlier.
  Write the outcomes as numbered checks with a worked case.
- Refunds and credits: who receives them (the client, never a
  person); correct any line that says otherwise.

## B5: quality-reviewer (S37700+)

- Acceptance sampling: the full normal, tightened and reduced
  inspection tables for every lot-size row, at the standard AQLs; the
  switching rules with a worked case for each class that ends in a
  rejected lot.
- C2PA: current specification clause numbers for manifest
  validation, the validation status codes (valid, unknown
  revocation, failure codes) as spelled, and the assertion fields
  for actions and digital source type, with a run-time check list.

## B6: client-onboarding (S37800+)

- Search Console set-up: property kinds and the `siteUrl` form,
  verification, what to check in `sites.list` (link G1 for API
  limits).
- GA4 to BigQuery at onboarding: daily or streaming choice, cost and
  gaps (link G1).
- DMARC at onboarding: link B3's report fields.
- LinkedIn Page roles to request at onboarding (link G3).

## B7: project-manager (S37900+)

- Link G2 for e-invoicing penalties after go-live.
- Earned value: the rule when TCPI and CPI differ by more than a set
  gap (state it), level-of-effort share limits, with a worked case.
- Network review: an overlap already present in a draft network is
  not by itself a fault; what to check instead.

## B8: social-media-manager (S38000+)

- Paid creator work: one post per creator with its own toggle (link
  G3); a brief states how cut-downs derive from the main film; keep
  the native frame rate (link G3); Story captions (link G3).

## B9: generation-specialist (S38100+)

- Runway: current rates per model and feature (image, upscaler,
  avatar, extension), auto-duration billing, surcharges for
  reference audio and input video.
- Provenance for text placed in post: the C2PA action and digital
  source type values to record.

## B10: logo-designer (S38200+)

- Before any DNS change (BIMI): check the client's change-freeze
  calendar and exemption route; `t=y` testing (link B3).
- Fees: a fee total includes fines and late fees still due.
- Trade mark: when a certificate can issue from prior use.
- App icon spec: ship a mask preview and an on-device check plan;
  maskable safe-zone sizes.

## B11: logo-designer (S38300+)

- Email signatures: an email-client support table, tenant-level
  roaming signatures, dark-mode logo handling.
- Office cloud fonts: the Windows registry value and type, the Mac
  preference key, minimum builds per platform including Android.
- Print: current print-condition data sets (FOGRA and others) and
  which to use for laminated work.
- vCard: the N property and its component count; check every
  example.

## B12: arabic-editor (S38400+)

- Kashida before a quotation mark or bracket that follows the
  definite article: the rule and its fix.
- Findings: check line numbers against the file; one finding per
  kind per line.
- Markup direction: where markup sets direction, remove the CSS
  `direction` that duplicates it.
- Never invent send windows or dates not in the material.

## B13: social-media-manager (S38500+)

- Link G3 for X trends by place, pricing and the search index.
- Method: replay a draft query against recent search before it
  goes live, as a numbered check with a worked case.

## B14: operations-manager (S38600+)

- Link G2 for Central Bank critical-operation changes.
- Provider API spend limits: the error returned (JSON path), the SDK
  exception class per SDK, and the recovery path.
- Incident order: fix and sandbox test before an outward re-run;
  least privilege first. Numbered checks with a worked case.

## B15: film-editor (S38700+)

- IAMF loudness information: the info-type bitmask and the integer
  storage of loudness range.
- BW64 and ADM: chunk IDs (including UTF-8 metadata), meaning of an
  absent version, profile and coordinate attributes, the BS.2088 to
  BWF revision mapping.
- Loudness QC: the integrated tolerance for pre-recorded material in
  the governing framework; mark vendor-quoted tolerances unverified.

## B16: film-producer (S38800+)

- Flicker: frame rate = light pulse rate / n is safe at any shutter;
  worked cases at 25 and 100 fps, PWM LED, mixed sources.
- Camera bodies the studio books (ALEXA 35 first): maximum frame
  rate per format and media, codec per media, temperature limits.
  Put the table in the file the router names first.
- AI disclosure examples (link G3); plan as booked: only installed
  licences count; TLCI with its Qa scale; R128 s1 tolerance; ascmhl
  flags; frame-rate and timebase arithmetic.

## B17: minor topics for passing agents (S38900+)

- Film Editor (colour-grading): ACES 2.0 tone-scale values, gamut compression
  exponent; BT.2408 HLG step; DSCS initialisation.
- creative-director: UAE Design System layout and colour defaults;
  national accessibility policy indicators; sign-language criteria
  for service videos.
- seo-specialist: Google translated-results languages; Search
  Console impression floor; Product `category` types and attributes.
- gulf-reader: dialect corpus sizes; CLDR era-code history; where a
  systemic finding is filed.
- social-media-manager (community): template category from content; media-owner
  hide and delete rules; block API limits.
- Files: those five packs and their evals.

## B18: performance-lead (S39000+)

- Conversion adjustments: the age limit for an adjustment, the wait
  before one is accepted, how a retraction behaves (including silent
  failure and undo for imports), and the Data Manager upload route
  (error names, fast-fail, status checks, the absence of a retraction
  type, identifiers to send again). Correct every line that says to
  state no limit.
- Seasonality adjustments and data exclusions: route the SKILL.md so
  the file holding them is opened for any adjustment, exclusion or
  target-change job; add the evaluation window after convergence and
  the conversion-lag start for an exclusion, as numbered checks.
- LinkedIn and TikTok ads in depth: audience and list rules, lead
  form and budget limits, event ID and sensitive-page rules, Spark
  authorisation, special-category scope (link G3 where shared).
- Current Google Ads and Meta Marketing API versions with sunset
  dates; the Meta account spending-limit rule written into this pack.

## B19: web-developer (S39100+)

- glTF mesh compression: the status of `KHR_meshopt_compression`
  and `EXT_meshopt_compression` today, the three.js release that
  first reads each, bitstream versions and filters; a rule for when
  to move from one to the other.
- KTX2 at run time: the GPU format each Basis mode transcodes to on
  phones and desktops, and the uncompressed fallback for non-colour
  data.
- Platform limits table: store API rate-limit scope, order backfill
  batch size, CMS locale counting and its flag, localisation plan
  tiers, site-builder plan, seat and bandwidth add-on prices,
  redirect and CMS field caps.
- Route the WCAG 2.2.2 pause rule and long-task ordering into the
  QA checklist.
