# Skill matrix: the social media manager

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, Gap. A row is `built` only if its proof could be run
today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`) and **the marketing
  services** (`packages/marketing`), run as their test files; **the
  connectors** (`packages/connect-*`), tested on fakes; **eval-run**
  (`packages/eval-run`), which judges a pack answer against its rubric and
  needs a live run.

## Summary of state

Built: 3 rows. Partly built: 8. Not built: 1. Rows: 12.

## Rows

### SM01. Platform strategy by account stage

- Mastery: chooses platforms, formats and a posting load from the client goal,
  audience and account maturity, and says what not to do.
- Proof task: for two fixture clients (a new account and a mature one) write
  the platform choice and a 90-day plan with reasons.
- Measured by: a second reader with the assessment rubric in
  evals/social-media-manager. Reference: Meta Blueprint and TikTok for
  Business published best-practice guides; Cannes Lions and Effie social case
  summaries.
- Pass line: every platform choice cites a client fact; at least 1 platform is
  refused with a reason; the reader scores 2 of 3 or better on every rubric
  line.
- State: partly built
- Backed by: skills/social-media-manager/playbooks/platform-strategy.md,
  skills/social-media-manager/playbooks/instagram-account-stages.md,
  skills/social-media-manager/frameworks/content-matrix.md,
  evals/social-media-manager/rubric-assessment.md
- Gap: no run of the eval against a leading-agency answer; no measured case
  where a plan grew an account.

### SM02. Content calendar and slotting

- Mastery: a month of posts sized to the budget, spread across pillars, with
  no clash against Ramadan, national days or prayer-sensitive dates.
- Proof task: build a 30-day calendar for a fixture client and run the
  calendar and schedule checks over it.
- Measured by: gulf-calendar-check and schedule-check tests in
  packages/engine. Reference: the published Meta and TikTok posting guidance
  for slot counts; public national-day and Hijri calendars for dates.
- Pass line: zero posts on a blocked date; every moving date carries its
  one-day note; slot count is at most the intake sizing; the test run prints
  no failure.
- State: built
- Backed by: packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts,
  packages/engine/src/marketing/schedule-check.ts,
  skills/social-media-manager/playbooks/monthly-calendar.md,
  skills/social-media-manager/templates/content-calendar.md
- Gap: the check proves the rules, not that the ideas are strong; no blind
  quality judgement of a calendar.

### SM03. Hooks and short-video craft

- Mastery: opens a short video so the first two seconds earn the third, holds
  attention to the end, and ends on one clear next step.
- Proof task: write five hooks and one full script for a fixture brief; score
  them on the reels scorecard and on a retention curve.
- Measured by: the reels scorecard, then retention from a real post.
  Reference: TikTok Creative Codes and YouTube Shorts creator guidance as
  published; Cannes Lions short-form shortlist, technique only.
- Pass line: scorecard 8 of 10 or better; on a real post, 3-second hold at
  least the platform median and no cliff before 50 percent of the length.
- State: partly built
- Backed by: skills/social-media-manager/frameworks/hooks.md,
  skills/social-media-manager/frameworks/reels-scorecard.md,
  skills/social-media-manager/frameworks/retention-engineering.md,
  skills/social-media-manager/frameworks/retention-analytics.md
- Gap: no retention data read back from a connector in a proof; the scorecard
  is a human sheet, not a tool.

### SM04. Video brief and on-camera direction

- Mastery: a brief a crew or a generation tool can shoot without a call:
  shots, words, length, safe zones, sound, rights.
- Proof task: write the video brief for a fixture client and hand it to a
  person who has not seen the client; they list the shots back.
- Measured by: the video brief review checklist and the hand-back test.
  Reference: Netflix and Apple public production briefs and the BBC editorial
  video guidance, technique only.
- Pass line: the stranger lists every shot and its length with no question
  about intent; the checklist has zero open items.
- State: partly built
- Backed by: skills/social-media-manager/templates/video-brief.md,
  skills/social-media-manager/checklists/video-brief-review.md,
  skills/social-media-manager/playbooks/direct-the-video.md,
  skills/social-media-manager/examples/video-brief-sahaab.md
- Gap: no hand-back trial has been run; no link from the brief to the film
  editor output.

### SM05. Carousel, graphic and thumbnail briefs

- Mastery: a swipe sequence and a cover that carry one idea, readable at phone
  size, in both scripts.
- Proof task: brief a 7-slide carousel and its cover for a fixture client in
  English and Arabic.
- Measured by: the graphic designer reading the brief, plus the platform-specs
  size sheets. Reference: Instagram carousel guidance and LinkedIn
  document-post guidance as published; Pentagram and Collins public social
  work, technique only.
- Pass line: the designer returns 0 questions; every slide fits the stated
  safe zone; the cover reads at 120 px wide.
- State: partly built
- Backed by: 
  skills/social-media-manager/playbooks/carousel-and-thumbnail-brief.md,
  skills/platform-specs/organic/instagram.md,
  skills/social-media-manager/frameworks/content-matrix.md
- Gap: no designer trial; no render-and-measure tool for safe zones on social
  cuts.

### SM06. Arabic and English post writing

- Mastery: posts that read as native in each language, not translated, with
  correct numerals, direction and Gulf register.
- Proof task: write one post in both languages for a fixture client and run
  the Arabic copy check; give both to a Gulf reader.
- Measured by: arabic-copy-check in packages/engine and a native Gulf reader.
  Reference: Unicode Bidirectional Algorithm (UAX 9) and the Arabic typography
  notes of the W3C ALReq, as method.
- Pass line: zero faults from the copy check; the native reader marks 0
  sentences as translated-sounding.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-copy-check.ts,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  skills/social-media-manager/frameworks/bilingual-posting.md,
  skills/social-media-manager/frameworks/localisation.md
- Gap: the check finds faults but cannot judge voice; no native-reader trial
  recorded.

### SM07. Pre-publish gate

- Mastery: nothing goes live that breaks a platform limit, a rights rule, a
  claim rule or the brand safety line.
- Proof task: run a fixture batch with five planted faults (over-long caption,
  banned claim, missing credit, wrong size, blocked date) through the gate.
- Measured by: the pre-publish tests in packages/marketing. Reference:
  platform published limits as read into skills/platform-specs; ASA and
  CAP-style plain claim rules as method only.
- Pass line: all 5 planted faults are refused, each with its reason; a clean
  batch passes with 0 refusals.
- State: built
- Backed by: packages/marketing/src/marketing/services/prepublish.ts,
  packages/marketing/src/marketing/services/prepublish-rules.ts,
  packages/marketing/tests/marketing/services/prepublish.test.ts,
  skills/social-media-manager/checklists/pre-publish.md
- Gap: rules cover limits and claims; no check on whether the post is any
  good.

### SM08. Weekly social report with true figures

- Mastery: a report whose every number ties to a platform read, with what it
  means and what changes next week.
- Proof task: build the weekly report from a fixture data set and run the
  report check; alter one figure and run it again.
- Measured by: social-report-check tests in packages/marketing. Reference: the
  Meta, TikTok and LinkedIn published metric definitions; the IAB and MRC
  measurement guidelines as method.
- Pass line: a true report passes with 0 flags; the altered figure is caught
  and named; every figure carries its source and period.
- State: built
- Backed by: 
  packages/marketing/src/marketing/services/social-report-check.ts,
  packages/marketing/src/marketing/services/social-report-roll.ts,
  packages/marketing/tests/marketing/services/social-report.test.ts,
  skills/social-media-manager/templates/social-report.md,
  skills/social-media-manager/checklists/report-review.md
- Gap: figures are checked; the insight and the next-week advice are not
  scored.

### SM09. Publishing and scheduling through connectors

- Mastery: posts reach the right account at the right time, once, with the
  right media, and a failure is seen and said.
- Proof task: schedule a fixture post to each connected platform in a sandbox
  and read it back.
- Measured by: the connector publish tests per platform. Reference: each
  platform's published content publishing API documentation.
- Pass line: every platform returns a post id that reads back with the stated
  text and media; 0 duplicate posts after a forced retry.
- State: partly built
- Backed by: packages/connect-meta/tests/publish-ig.test.ts,
  packages/connect-meta/tests/publish-fb.test.ts,
  packages/connect-tiktok/tests/publish.test.ts,
  packages/connect-linkedin/tests/publish.test.ts,
  skills/social-media-manager/playbooks/schedule-and-publish.md
- Gap: tests run on fakes; the live tests need real client credentials and
  have not run; no connector for some platforms in the proof.

### SM10. Creator and UGC programme

- Mastery: finds, scores, briefs and pays creators so the work fits the brand
  and the rights are clean.
- Proof task: score five fixture creators and brief one; check the licence and
  the disclosure line.
- Measured by: creator-score in packages/marketing and the creator checklist.
  Reference: ASA and CMA public influencer disclosure guidance and the IAB
  creator economy reports as method.
- Pass line: the score output names its inputs for every creator; the brief
  has a usage term and a disclosure line; 0 missing rights fields.
- State: partly built
- Backed by: packages/marketing/src/marketing/services/creator-score.ts,
  skills/social-media-manager/frameworks/creator-scoring.md,
  skills/social-media-manager/playbooks/creator-and-ugc-programme.md,
  skills/social-media-manager/checklists/creator-and-shoot-permits.md
- Gap: no test file for the score; no real creator data in a proof.

### SM11. Crisis and sensitive moments

- Mastery: sees a spike early, rates its severity, pauses the schedule and
  holds a line until facts are in.
- Proof task: replay a fixture spike of negative comments and run the
  detector, the severity table and the pause.
- Measured by: the spike tests in packages/engine and the severity framework.
  Reference: published crisis-communication method from the CIPR and PRCA,
  technique only.
- Pass line: the spike is flagged inside the fixture window by the stated
  thresholds; severity matches the labelled level; every scheduled post in the
  window is held.
- State: partly built
- Backed by: packages/engine/src/marketing/spike-detect.ts,
  packages/engine/tests/marketing/spike.test.ts,
  skills/social-media-manager/frameworks/crisis-severity.md,
  skills/social-media-manager/playbooks/crisis.md,
  skills/social-media-manager/examples/crisis-tharwa.md
- Gap: the detector is tested; the severity rating, the pause and the holding
  line are not code and have had no timed drill with a reader.

### SM12. Taste: work a leading agency would sign

- Mastery: the finished post, video and calendar match the craft of the best
  regional and global social work.
- Proof task: put five fixture posts beside five from a published award
  shortlist, unlabelled, in front of three senior judges.
- Measured by: a blind comparison scored by three judges. Reference: Cannes
  Lions, Effie and Dubai Lynx social and creator shortlists, technique only.
- Pass line: at least 2 of 3 judges place the agent's work in the upper half
  in at least 3 of 5 pairs.
- State: not built
- Backed by: skills/social-media-manager/SKILL.md
- Gap: no reference set, no judges, no trial. The owner rated craft low
  elsewhere; this row is the honest measure.
