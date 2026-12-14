# Fix wave 3 after exam 2: retrieval and shared packs

ROLE: WORKER briefs. Unit R1 and units G1 to G3 in this file; units
B1 onward in `u-fix-e2r3-agents.md`. A worker does one unit. File
sets do not overlap. Base branch: `claude/adoring-franklin-htqrwx`.
Push only to the branch named in the session prompt. Open no pull
request.

## Why this wave is different

A fact only helps if the agent opens the file that holds it. This
wave adds a lookup rule for exact values and, for every topic, makes
the fact right against a primary source read today and reachable in
one step from the words a task would use.

## Rules for every unit

The eleven "Rules for every unit" in `docs/briefs/u-fix-e2.md` and
rules 3 to 6 in `docs/briefs/u-fix-e2r2.md` bind every unit here,
with these changes and additions:

1. Source numbers: only the range your unit names.
2. Time limit 150 minutes. Report to the lead session
   `session_01CnH9wt6XhAcUhHV3HNiWX3` with send_message.
3. Verbatim. For every figure, interval, clause number, code or
   field name you write or keep, put a short verbatim excerpt of the
   primary source (one line, in quotation marks) next to its entry
   in `sources.md`. If you cannot read the source today, mark the
   fact "unverified" in the pack and list it in your report.
4. Routing. For each topic of your unit, the `SKILL.md` router must
   have a line whose words match how a client or a task would ask
   (the plain words, not the file's title), pointing to the file
   that holds the fact. Where a playbook covers the task, the
   playbook step that needs the fact names the file and section.
   A fact in a framework or reference that no playbook or router
   line names counts as missing.
5. Retrieval tests. For each topic, add one eval scenario to your
   pack's evals (new files `scenarios-w3.md` and `rubric-w3.md`
   beside the existing ones, same format): a short task whose right
   answer needs the exact value, and a rubric line that names the
   file the agent must open. Invent your own neutral cases; never a
   real client, never a test paper.
6. Grep first. Before writing, grep all of `skills/` for the topic's
   key terms. Where another pack states the same fact differently,
   do not edit it: list file and line in your report.

## R1: exact-value lookup rule (tools; no source range)

- Goal: every agent, before it states an exact value (a number,
  limit, date, version, code, clause number, field or role name,
  file format detail), searches its own pack and the shared packs
  it loads for that value, and uses the pack's value with the file
  named. Where the pack has none, it says "not in the pack" and
  marks the value unverified, or checks it with a tool it has.
- Add this as one bullet in the `For every task:` list that
  `routerLines` builds in `tools/lib/build-role.mjs`, and as a
  numbered habit in the house habits (`habitLines`) with its long
  form wherever section 3a of the protocol is written (grep
  `tools/` and `org/` for "Close by shape" to find it).
- Keep it short: two to four lines each. Update
  `tools/build-agents.test.mjs` for the new text, run
  `npm run gen:agents` and commit the regenerated `agents/**`.
- Files: `tools/lib/build-role.mjs`, `tools/build-agents.test.mjs`,
  the protocol file that holds section 3a, `agents/**`.
- Checks: `npm run check` and `npm run -s gen:chka` must pass.

## G1: measurement and Google data (measurement, google-data;
S39200+)

- Offline conversion import to Google Ads (API and file): the
  upload rules (time windows from click, time-zone format, the
  identifier fields, consent fields), the error names as the API
  spells them with their meaning, how long a job takes to process
  and how often to check job status, and the diagnostics report.
- Conversion adjustments: retraction and restatement, and what to
  do when an import was wrong (can a retraction be undone, in what
  order). Check every pack line that says a step cannot be undone.
- GA4 data import for events: the validation and processing
  metrics shown after upload, what an imported row shows when it
  cannot be attributed (the dimension value as spelled), and the
  limits on reports and dashboards (cards per dashboard in the
  reporting tools the packs name).
- Search Console: the start dates of each AI-feature report and
  filter, with the help-page date; correct every pack that gives a
  different date (grep), listing them in your report if outside
  your set.
- Files: `skills/measurement/**`, `skills/google-data/**`.

## G2: Central Bank rules for financial-institution clients
(compliance; S39300+)

- Re-check every existing line on this topic. Re-read the
  Central Bank's operational risk, business continuity and
  outsourcing regulations and standards from the official
  rulebook today, article by article.
- Write: the board review interval for business continuity and
  outsourcing policies (clause and verbatim words); the steps
  before a material change to a critical system, including a
  parallel run where one system replaces another (clause); the
  contents of a no-objection request for material outsourcing, as
  a full lettered list (clause). Remove any line saying a step does
  not appear in the texts if it does.
- Files: `skills/compliance/**`.

## G3: platform and listening facts (platform-specs,
social-listening; S39400+)

- Instagram content publishing API: whether a Story accepts a
  caption, and what the API does with one; the Reels container
  rules for frame rate and how to conform a variable or
  non-standard frame rate (repeat or drop frames, re-mux).
- Meta: the account spending limit rule (how much spend can run
  past the limit), the Graph API and Marketing API version tables
  with their own expiry dates (state that they differ and give
  both), the async insights job quota rule exactly as documented,
  which legacy attribution windows insights still return, and the
  feature-settings edge for creative enhancements.
- LinkedIn: the current Page admin and paid-media role names as
  the help page spells them, and what each can do; Lead Gen Forms
  and matched-audience limits.
- TikTok: lead forms and custom audience limits.
- X search for listening: check the pack's line on reposts in
  keyword search and make the listening playbook step that builds
  a query name it.
- Files: `skills/platform-specs/**`, `skills/social-listening/**`.

## F1: consistency follow-ups (no new facts; S40400+ if needed)

Make each line below agree with the fact already verified in the
pack named; cite that pack's source number, do not add new facts.

- Loudness: `skills/video-editing/loudness-standards.md` about line
  40, `variants-and-sound-off.md` about 89, `sound-finishing.md`
  about 50, `skills/film-editor/checklists/passes-and-lock-check.md`
  about 21 say "within 0.5 LU". Check each against the
  sound-designer pack (R 128 QC ±0.2 LU; ±1.0 LU where the target is
  not practically achievable; 0.5 LU only in an old revision). Where
  the line is A/B level matching rather than QC, say so.
- SPF: `skills/web-developer/playbooks/domains-dns-hosting.md` about
  line 56, `skills/crm-email-specialist/playbooks/deliverability.md`
  about 23 and `library/g6/bulk-sender-thresholds.md` about 27: add
  that SPF is checked, and aligned, on the Return-Path domain (see
  client-onboarding `setup-domain-email.md` section 3).
- Instagram Story captions: `skills/social-media-manager/playbooks/
  stories.md` about line 38 and its Instagram platform file point to
  `skills/platform-specs/organic/instagram.md` "Stories".
- Performance lead: `library/l1/conversion-adjustments.md` check 7
  agrees with `skills/measurement/google-ads-adjustments.md` (API
  enum names RETRACTION and RESTATEMENT beside the file values; the
  workaround's limits). `api-versions-and-spend-cap.md` links
  `skills/platform-specs/ads/meta-delivery-limits.md` and states no
  overshoot figure the platform does not publish.
- Marketing analyst: `frameworks/reporting-tool-limits.md` links
  `skills/measurement/event-limits.md` for report limits.
- SEO: `skills/seo-specialist/frameworks/search-console-reports.md`
  about line 33: drop the superseded "earlier reading" paragraph;
  link `skills/google-data/search-console-api.md` for the dates.
- Files: only those named. Time limit 60 minutes.
