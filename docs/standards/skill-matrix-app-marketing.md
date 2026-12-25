# Skill matrix: app marketing

Version 1, 2026-12-11 (round 59). Owner directions: `LEDGER.md` 4en
(mastery, a proof per skill) and 4er (no person in the loop). This file
measures the app-marketing pack and its agents. The file
`skill-matrix-app.md` measures the web app product and stays as it is.
The shape is that of `skill-matrix-web.md`: eight fields per row, and
`built` means a proof could be run today with the tool named and its
pass line read from the output. Knowledge in a pack alone is at most
`partly built`.

## How to read it

Tools named here:

- **Pack check**: `node tools/validate-pack.mjs skills/app-marketing`.
- **The eval sheet** (`evals/app-marketing/questions.md`): factual questions
  answered from the pack and scored by a second automated reader. No scored run
  is recorded.
- **arabic-check** and **reader-panel** (`packages/`): the machine and reader
  halves of the Arabic check (4er).

Release of spend, a public listing, sends to real people and tracking
declarations is the client's yes. Store listings are not a service we sell
(4vi): the listing is advice the client publishes. Nothing here claims
compliance or store acceptance.

## Summary of state

Built: 0 rows. Partly built: 16. Not built: 0. Rows: 16.

## Rows

### M01. Store listing

- Mastery: names, text, screenshots, previews and icons on both stores within
  the limits, in English and Arabic.
- Proof task: write the listing for a fictional app on both stores, in two
  languages.
- Measured by: the limits table in the file; arabic-check and reader-panel for
  the Arabic.
- Pass line: every field is within its limit; no claim without a source; Arabic
  passes both.
- State: partly built
- Backed by: packages/arabic-check/, packages/reader-panel/,
  skills/app-marketing/store-listing.md
- Taught in: `store-listing.md`.
- Gap: no tool counts store fields; limits are quoted from pages dated
  2026-12-10.

### M02. Search and keywords

- Mastery: builds a keyword sheet with a source per term and no word repeated
  across name, subtitle and field, with Arabic forms.
- Proof task: build a sheet of 40 terms for a fictional app, English, Arabic and
  Latin-letter Arabic.
- Measured by: the sheet steps in the file; eval questions Q2, Q41, Q42.
- Pass line: each term has a source, relevance and difficulty; zero repeated
  words; Arabic variants kept.
- State: partly built
- Backed by: skills/app-marketing/aso-keywords.md,
  evals/app-marketing/questions.md
- Taught in: `aso-keywords.md`.
- Gap: no store search tool; rank is read by hand after 14 days.

### M03. Product page variants

- Mastery: builds custom product pages and runs a page test read on conversion.
- Proof task: plan one page per channel and one test with its read date.
- Measured by: the file; eval question Q34; packages/experiment-stats for the
  read.
- Pass line: every paid channel has a page; the test has a metric and a stop
  rule.
- State: partly built
- Backed by: packages/experiment-stats/,
  skills/app-marketing/product-page-variants.md
- Taught in: `product-page-variants.md`.
- Gap: experiment-stats has not been run on store data.

### M04. In-app events

- Mastery: plans a timed event with its card, dates and a sector goal.
- Proof task: plan an Eid event for a fictional app.
- Measured by: the file; eval questions.
- Pass line: dates, card, goal event and the page it points to are all named.
- State: partly built
- Backed by: skills/app-marketing/in-app-events.md
- Taught in: `in-app-events.md`.
- Gap: no store event reader.

### M05. Apple Ads

- Mastery: plans brand, category and discovery campaigns and reads search terms.
- Proof task: draft a campaign plan with caps and a term-report read.
- Measured by: the file; eval questions.
- Pass line: every campaign has a goal event, a cap and an end date.
- State: partly built
- Backed by: skills/app-marketing/apple-ads.md
- Taught in: `apple-ads.md`.
- Gap: UAE availability not confirmed on a page.

### M06. Google app campaigns

- Mastery: runs installs, engagement and pre-registration on Google.
- Proof task: draft an installs plan with assets and an event goal.
- Measured by: the file; connect-google (read only) for the data.
- Pass line: all assets, the goal event and bid basis are named.
- State: partly built
- Backed by: packages/connect-google/,
  skills/app-marketing/google-app-campaigns.md
- Taught in: `google-app-campaigns.md`.
- Gap: connect-google does not read app campaigns today.

### M07. Meta app promotion

- Mastery: runs app ads with concepts, an event goal and a learning read.
- Proof task: draft an Advantage+ app plan with six concepts.
- Measured by: the file; connect-meta paid side tests.
- Pass line: all six concepts, one goal event, spend cap.
- State: partly built
- Backed by: packages/connect-meta/, skills/app-marketing/meta-app-promotion.md
- Taught in: `meta-app-promotion.md`.
- Gap: vendor help pages unread.

### M08. iOS attribution

- Mastery: reads iOS paid results with delays, thresholds and conversion values.
- Proof task: explain a delayed, thin iOS report and map values to events.
- Measured by: the file; eval questions.
- Pass line: all delays named; value map covers every goal event.
- State: partly built
- Backed by: skills/app-marketing/skan-adattributionkit.md
- Taught in: `skan-adattributionkit.md`.
- Gap: no postback fixture.

### M09. Attribution partners

- Mastery: picks and audits a partner, reconciles installs and fraud.
- Proof task: reconcile partner installs to the store with the gap stated.
- Measured by: the file; packages/attribution; packages/lift for cause.
- Pass line: every gap is stated and inside the agreed band or explained.
- State: partly built
- Backed by: packages/attribution/, packages/lift/,
  skills/app-marketing/attribution-partners.md
- Taught in: `attribution-partners.md`.
- Gap: partner help centres unread.

### M10. Deep links

- Mastery: opens the right screen from an ad, push or page.
- Proof task: test links in five contexts and record each.
- Measured by: the file; eval questions.
- Pass line: five contexts pass, with a fallback to the store page.
- State: partly built
- Backed by: skills/app-marketing/deep-links.md
- Taught in: `deep-links.md`.
- Gap: no device test tool.

### M11. Push and in-app messages

- Mastery: plans permission, cadence and copy for messages.
- Proof task: plan a welcome and first-value sequence after consent.
- Measured by: the file; arabic-check for Arabic copy.
- Pass line: consent is recorded, every cadence has a cap, Arabic passes.
- State: partly built
- Backed by: packages/arabic-check/,
  skills/app-marketing/push-and-in-app-messages.md
- Taught in: `push-and-in-app-messages.md`.
- Gap: sends are the client's yes.

### M12. Retention and uninstalls

- Mastery: explains why installs grow while active users do not.
- Proof task: read day-1 and day-7 retention by source and name the cause.
- Measured by: the file; eval questions.
- Pass line: every cohort has a number; one cause named with evidence.
- State: partly built
- Backed by: skills/app-marketing/retention-uninstalls.md
- Taught in: `retention-uninstalls.md`.
- Gap: benchmarks unsourced; targets come from the client's data.

### M13. Paywalls and upgrade screens

- Mastery: builds a subscription screen with the terms the store needs.
- Proof task: review a paywall against the rules in the file.
- Measured by: the file; eval questions Q38 to Q40.
- Pass line: all terms, restore and timing rules all pass.
- State: partly built
- Backed by: skills/app-marketing/paywalls-and-upgrade-screens.md
- Taught in: `paywalls-and-upgrade-screens.md`.
- Gap: no screen reader tool.

### M14. Store review and privacy

- Mastery: matches labels, Data safety and the tracking prompt to the SDK list.
- Proof task: compare the labels to a made-up SDK list.
- Measured by: the file; eval question Q37.
- Pass line: every SDK is declared; no label contradicts the list.
- State: partly built
- Backed by: skills/app-marketing/store-review-privacy.md
- Taught in: `store-review-privacy.md`.
- Gap: declarations are the client's yes.

### M15. UAE app sectors

- Mastery: sets the goal event by sector and plans the calendar.
- Proof task: pick goal events for four sectors and a Ramadan plan.
- Measured by: the file; eval questions Q35, Q36, Q43, Q44.
- Pass line: every sector has a goal event that is not installs.
- State: partly built
- Backed by: skills/app-marketing/uae-app-sectors.md
- Taught in: `uae-app-sectors.md`.
- Gap: market figures dated 2025 and 2026.

### M16. Launch and audit

- Mastery: runs a launch plan and a quarterly audit on evidence.
- Proof task: audit a fictional app against the checklist.
- Measured by: the file; eval questions Q45, Q46.
- Pass line: every checklist line has evidence and a pass or fail.
- State: partly built
- Backed by: skills/app-marketing/launch-and-audit-playbook.md
- Taught in: `launch-and-audit-playbook.md`.
- Gap: first real job still to run.

