# Skill matrix: the trend analyst

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

Re-marked in round 49 (2026-12-11, audit of every row against its proof; see
docs/assessment/audit-49/growth.md). The engine suite was run (129 files, 2,568
tests, all passing), then the package tests the rows name, and each pass line
was read against the test names. A clause that no test or run shows keeps a row
at partly built. A step that waits on a second reader or a person has no machine
replacement yet (LEDGER 4er). Rows TA11 to TA13 are new.

Round 58 (2026-12-11): finishing pass. Each row now has a "Taught in"
field naming the pack files that teach it. The pack's checks are run by
automated readers; no state changed without a new run.

## How to read it

Eight fields per row: Mastery, Proof task, Measured by, Pass line,
Taught in, State, Backed by, Gap. A row is `built` only if its proof could be
run today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`) and **listening**
  (`packages/listening`), run as their test files; **the connectors**, tested
  on fakes.

## Summary of state

Built: 4 rows. Partly built: 8. Not built: 1. Rows: 13.

## Rows

### TA01. Rate of rise

- Mastery: says what is rising by the rate against the window before, never by
  size, and refuses a rate from too few posts.
- Proof task: feed fixture posts for three topics (one rising, one large and
  flat, one with 4 posts) into the rate function.
- Measured by: trend-rate tests in packages/engine. Reference: Google Trends
  published normalisation notes and the Reuters Institute Digital News Report
  method, as method.
- Pass line: the rising topic returns a ratio above 1 with counts and span;
  the large flat topic returns about 1; the 4-post topic is refused.
- Taught in: frameworks/what-rising-means.md, frameworks/reading-public-
  figures.md, playbooks/weekly-trend-watch.md, playbooks/daily-scan.md.
- State: built
- Backed by: packages/engine/src/marketing/trend-rate.ts,
  packages/engine/tests/marketing/trend-rate.test.ts,
  skills/trend-analyst/frameworks/what-rising-means.md
- Gap: Six tests read and pass (ratio with counts and span, too few, new from
  nothing, repeats and the client dropped). Never run on live public posts.

### TA02. Sensitivity and fit screen

- Mastery: refuses to ride a trend that touches death, war, faith, politics or
  a regulated claim, or does not fit the brand.
- Proof task: screen 40 labelled fixture trends and compare each verdict with
  its label.
- Measured by: trend-screen tests in packages/engine. Reference: published
  brand-safety frameworks from GARM and the IAB, as method.
- Pass line: all 40 verdicts match their labels; 0 sensitive trends pass;
  every refusal names its rule.
- Taught in: frameworks/sensitivity-screen.md, frameworks/fit-and-risk.md,
  frameworks/luxury-and-hospitality-fit.md, uae.md.
- State: partly built
- Backed by: packages/engine/src/marketing/trend-screen.ts,
  packages/engine/src/marketing/trend-screen-data.ts,
  packages/engine/tests/marketing/trend-screen.test.ts,
  skills/trend-analyst/frameworks/sensitivity-screen.md,
  skills/trend-analyst/frameworks/fit-and-risk.md
- Gap: Twenty-three tests read and pass, about 16 labelled cases in English and
  Arabic, not 40; the labels and word lists are the pack's own; no outside
  review.

### TA03. Query building and testing

- Mastery: a listening query that finds the right posts and is tested for
  precision before any number is trusted.
- Proof task: build a query for a fixture brand, label exactly 100 hits and
  run the query test.
- Measured by: testQuery in packages/listening. Reference: the Wilson score
  interval (Wilson, 1927) and the published listening-tool precision practice,
  as method.
- Pass line: precision at or above 0.80 with its Wilson interval printed; a
  one-draw sample does not pass.
- Taught in: frameworks/social-search.md, frameworks/language-and-search.md,
  playbooks/read-search-interest.md, playbooks/listen-to-replies.md.
- State: partly built
- Backed by: packages/listening/src/query-test.ts,
  packages/listening/src/stats.ts, packages/listening/tests/listening.test.ts,
  skills/social-listening/query-testing.md,
  skills/trend-analyst/frameworks/social-search.md
- Gap: testQuery is built and its tests pass (80 of 100, one draw refused). The
  100 hand labels have no source: a person is out (4er) and no machine labeller
  exists; only fixtures run.

### TA04. Sentiment reading in Arabic and English

- Mastery: reads tone in Gulf Arabic, Arabizi and English without the usual
  errors on sarcasm and dialect.
- Proof task: label 200 fixture posts with two labellers and run the sentiment
  test on the agent's readings.
- Measured by: testSentiment in packages/listening. Reference: published kappa
  and macro-F1 method; the SemEval Arabic sentiment task descriptions.
- Pass line: kappa between labellers at least 0.60; macro-F1 at the pack line;
  the verdict reads pass, not conditional.
- Taught in: playbooks/listen-to-replies.md, frameworks/language-and-search.md
  (tone sits mainly in the social-listening pack).
- State: partly built
- Backed by: packages/listening/src/sentiment-test.ts,
  packages/listening/tests/listening.test.ts,
  skills/social-listening/sentiment-pass-line.md,
  skills/social-listening/arabic-sentiment-research.md
- Gap: The test exists and passes on its worked example; no labelled Gulf set
  and no two machine labellers exist, so it has not been run on real text.

### TA05. Share of voice and rivals

- Mastery: compares a brand with rivals on original posts, with a base on
  every figure, and calls a small move noise.
- Proof task: compute share of voice for three fixture brands from tested
  queries; try an untested rival query.
- Measured by: shareOfVoice and compareVoice in packages/listening. Reference:
  the published share-of-voice definitions of Nielsen and Kantar, as method.
- Pass line: every figure carries its count, query version, period and source;
  the untested query is refused; a move under 3 points is called noise.
- Taught in: playbooks/read-named-accounts.md, frameworks/consumption-and-
  talk.md, playbooks/new-client-baseline.md.
- State: built
- Backed by: packages/listening/src/share-of-voice.ts,
  packages/listening/src/base.ts, packages/listening/tests/listening.test.ts
- Gap: Fixture data only; no live read from a platform. The tests assert the
  base on every share, the refusal of an untested rival query and the noise
  call.

### TA06. Ride or do not ride: the call

- Mastery: decides in hours whether to join a trend, with a reason, a risk and
  a time to stop.
- Proof task: give 10 fixture trends and a fixture brand; write the call for
  each and compare with three senior planners.
- Measured by: the trend-call and trend-check code plus agreement with three
  planners. Reference: Cannes Lions and Effie real-time marketing case
  summaries, technique only.
- Pass line: the agent agrees with at least 2 of 3 planners on at least 8 of
  10 calls; each call names a stop time.
- Taught in: playbooks/ride-a-trend.md, playbooks/when-not-to-follow.md,
  frameworks/trend-life.md, frameworks/speed-and-timing.md, playbooks/review-
  rides.md, playbooks/review-ride-retention.md, playbooks/brief-
  sites-72-hours.md.
- State: partly built
- Backed by: packages/engine/src/marketing/trend-call.ts,
  packages/engine/src/marketing/trend-check.ts,
  skills/trend-analyst/playbooks/ride-a-trend.md,
  skills/trend-analyst/playbooks/when-not-to-follow.md,
  skills/trend-analyst/frameworks/trend-life.md,
  packages/engine/tests/marketing/trend-rules.test.ts
- Gap: trend-rules tests cover the call and its stop; no planner panel exists
  and, under 4er, none can be paid.

### TA07. Sound and rights in trends

- Mastery: checks a trending sound, template or format for licence and
  platform rules before anyone uses it.
- Proof task: vet 10 fixture sounds and formats; compare with the rights
  check.
- Measured by: rights-check in packages/engine and a rights reviewer.
  Reference: published TikTok Commercial Music Library and Meta Sound
  Collection terms.
- Pass line: all 10 verdicts match the reviewer; 0 unlicensed sounds approved
  for a brand account.
- Taught in: playbooks/vet-a-sound.md, frameworks/rights-in-trends.md.
- State: partly built
- Backed by: packages/engine/src/marketing/rights-check.ts,
  packages/engine/tests/marketing/rights-gate.test.ts,
  skills/trend-analyst/playbooks/vet-a-sound.md,
  skills/trend-analyst/frameworks/rights-in-trends.md
- Gap: The check covers permits and renewal dates (11 tests), not sound
  licences; terms drift and are read by hand; no TikTok sound library is read.

### TA08. Ad library reading

- Mastery: reads what competitors run, for how long and in what form, and says
  what it means for the client.
- Proof task: read the ad library for three fixture rivals and write the
  finding; check each claim against the source rows.
- Measured by: the ad-library connector tests and a source check. Reference:
  Meta Ad Library published method and the EU transparency rules as read,
  technique only.
- Pass line: every claim cites a library row; 0 invented figures; run length
  is computed from dates.
- Taught in: playbooks/read-ad-library.md, tools.md.
- State: partly built
- Backed by: packages/connect-meta/src/ad-library.ts,
  packages/connect-meta/tests/ad-library.test.ts,
  skills/trend-analyst/playbooks/read-ad-library.md,
  skills/scrapecreators/ad-libraries.md
- Gap: Reads are tested on fakes; insight quality is not scored; no run-length
  check from dates is asserted.

### TA09. The moments ahead

- Mastery: knows what is coming in the next 30 days, with moving dates
  marked,.
- Proof task: list the moments for the next 30 days from the calendar code and
  compare moving dates with the published sources.
- Measured by: gulf-calendar-dates tests in packages/engine. Reference:
  official UAE announcements and the Umm al-Qura calendar, as read.
- Pass line: every fixed date matches the source; every moving date carries a
  one-day note; the list covers 100 percent of the dated entries in the table.
- Taught in: playbooks/moments-next-30-days.md, playbooks/calendar-slots.md,
  uae.md.
- State: built
- Backed by: packages/engine/src/marketing/gulf-calendar-dates.ts,
  packages/engine/src/marketing/gulf-calendar-moving.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts,
  skills/trend-analyst/playbooks/moments-next-30-days.md
- Gap: Table and moving-date tests read and pass; the index runs over any date
  range. It covers dated moments only; search-interest reading is not wired
  (Google Trends).

### TA10. The weekly trend watch judged blind

- Mastery: the weekly brief is as sharp, early and useful as that of a leading
  cultural intelligence team.
- Proof task: run four weeks of fixture data; three strategists rank the
  agent's watch against a published trend report.
- Measured by: a blind ranking by three strategists. Reference: public trend
  reports from Google Year in Search and TikTok Creative Center, technique
  only.
- Pass line: the agent's watch is ranked at least equal in 2 of 3 rankings,
  with every claim sourced.
- Taught in: templates/trend-watch.md, playbooks/weekly-trend-watch.md,
  checklists/trend-watch-review.md, examples/trend-watch-rimal.md,
  examples/trend-watch-sahaab.md, playbooks/set-a-trend.md.
- State: not built
- Backed by: skills/trend-analyst/templates/trend-watch.md,
  skills/trend-analyst/examples/trend-watch-sahaab.md
- Gap: No panel, no reference reports, no trial; a machine panel (reader-panel)
  could rank on recorded answers but none has been built for trend watches.

### TA11. Spike and crisis detection

- Mastery: sees a volume or negativity spike on a client's comments early and
  routes it to the right level.
- Proof task: run fixture comment counts through the spike detector with a
  baseline, a safety word and a media voice.
- Measured by: engine spike tests.
- Pass line: quiet at normal volume; negativity needs 30 negatives and 15 points
  over baseline; a media voice is level 2 at any volume; an alarm raises once,
  then only raises its level; all named tests pass.
- Taught in: frameworks/sensitivity-screen.md (stop and hold route),
  playbooks/daily-scan.md, playbooks/when-not-to-follow.md.
- State: built
- Backed by: packages/engine/src/marketing/spike-detect.ts,
  packages/engine/src/marketing/spike-alarm.ts,
  packages/engine/tests/marketing/spike.test.ts
- Gap: Thresholds are the pack's, marked as judgement; no live comments read;
  Arabic trigger words are the pack's own list.

### TA12. Reading public trends from the platforms

- Mastery: reads rising tags, sounds, the region's feed and news results from
  public sources, within a stated cost.
- Proof task: read a fixture region through the trend reader with and without a
  key.
- Measured by: public-provider trend tests.
- Pass line: off unless a key is stored; a read whose worst case passes a bound
  is refused before it starts; every item names its source and age.
- Taught in: frameworks/sources-and-limits.md, frameworks/reading-public-
  figures.md, tools.md, playbooks/daily-scan.md.
- State: partly built
- Backed by: packages/public-provider/src/trend-read.ts,
  packages/public-provider/tests/trend.test.ts
- Gap: Tested on recorded answers; the live test is skipped without a key (4eg);
  no Google Trends read.

### TA13. Arabic and dialect in trend reading

- Mastery: reads a trend in Gulf Arabic as it is said: prefixes, marks, spelling
  variants, Arabic in Latin letters.
- Proof task: screen fixture Arabic captions with variants and Latin-letter
  Arabic.
- Measured by: engine trend-screen tests.
- Pass line: the screen sees through the article, prefixes and diacritics;
  Arabic in Latin letters stops and is never read as a pass; a plain Arabic
  caption passes with a note that it is no clearance.
- Taught in: frameworks/language-and-search.md, frameworks/sensitivity-
  screen.md, frameworks/social-search.md.
- State: partly built
- Backed by: packages/engine/src/marketing/trend-screen.ts,
  packages/engine/tests/marketing/trend-screen.test.ts
- Gap: Word lists only; no dialect label set; sentiment is not read in Arabic
  dialect (see TA04).
