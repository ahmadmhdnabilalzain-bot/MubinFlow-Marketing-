# Playbook: research users for conversion

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

Trigger: the funnel shows where, and you need why; or no data exists.
Output: a research note with themes and hypotheses, graded B.
Effort: 1 to 3 days depending on method.

Decision rule: research answers "why" after the audit has said "where".
A finding needs two sources that agree; one source is a lead. Name the
method, the number of sessions or answers and the date beside every
finding, or it is a hypothesis ([audit](cro-audit.md) evidence rule).

Map: pick a method from "Method selection"; run it from "Steps"; the
longer plans from "Complete method"; synthetic users from "Decision points".

Methods and when to use each: pick the cheapest that can answer the
question.

## Method selection

- Heatmaps (click, scroll, area): where attention and taps go on a
  page with at least a few hundred sessions per device in the window
  ([Clarity settings](clarity-settings.md)) [judgment]. Use for layout and
  dead-click questions. Read mobile and desktop separately.
- Session recordings: why one step fails. Watch 20 sessions that
  dropped at the target step, per device, and note what happens.
  Stop when new recordings show nothing new.
- On-site and post-purchase surveys: reasons and objections
  ([survey design](../frameworks/survey-design.md)).
- Blind task-visitor runs: five to six `task-visitor` model runs per
  audience group and language, each a clean session given a page and
  a task; shows where a task breaks [S74][S75]. Model-run evidence.
- Sales, chat and call transcripts: the best source of the customer's
  own words and objections. Read 30 conversations; tag the first
  question, objection and the reason of loss. No names go in the pack
  or the report.
- Review mining: competitor and client reviews for what customers
  value and fear.

## Inputs

`cro-audit` or funnel findings, `marketing-strategy` for the
audience, `qa-report` for tool installation checks.

## Steps

1. Write the research question and the decision it will inform. Done
   when a possible answer would change what you ship.
2. Choose methods; check tools and consent ([tools](../tools.md)).
   Recording and heatmap tools need consent in regions that require it;
   Clarity's own FAQ says full replays are unavailable without cookie
   consent in consent-required regions [S33]; we treat
   the UAE as one. Done when consent handling is confirmed.
3. Collect. Targets: 20 recordings per segment; 50 survey answers on
   one page; 5 to 6 task-visitor runs per audience group; 30 existing
   transcripts
   [judgment].
4. Code and theme: the same procedure as survey analysis. Done when
   each theme has counts and three verbatim examples.
5. Triangulate: a finding stands when two sources agree (recording
   plus survey, or transcript plus funnel).
6. Output hypotheses with grade B, route to
   [hypotheses and backlog](hypotheses-and-backlog.md).

## Complete method: which playbook for which question

- Heuristic evaluation (no traffic, before launch):
  [heuristic evaluation](heuristic-evaluation.md).
- Task-visitor rounds, existing call notes, exit and post-action
  surveys (no recruiting): plan, task lines, second source, residual
  risk, analysis and note:
  [usability tests](usability-tests-and-interviews.md).
- Arabic readers: [attested-usage review](arabic-reader-review.md).
- Accessibility: [accessibility](../frameworks/accessibility-for-conversion.md).

Who does what: the agent writes the plan, task lines and note;
`task-visitor` runs the blind visitors. No new contact with any
person: no recruiting, no panel, no incentive, no host. Real visitors
appear only as data the client already holds (recordings, call notes,
chat logs, exit-survey answers). Say so in the research note.

Research cadence for a client with traffic: one task-visitor round
per audience group and language per quarter, existing call notes read
each quarter, a standing exit question on the one costly step, and
recordings reviewed monthly [judgment].

## Choosing

- Unknown cause of a drop: five to six task-visitor runs on the drop
  step plus an exit survey.
- Known problem, unknown fix: a prototype test of two options.
- Need for language to use: mine reviews, calls and chats first (cheapest).
- Need a number: a test, or a survey the client runs on a random
  sample; never five interviews.
- Customers hard to reach: use what the client already holds; never
  contact, recruit or pose as a customer or rival.

## More traps

- Interviewing only the client's friends.
- Asking what people would do rather than what they did.
- Sampling English speakers only on a bilingual site.

## Decision points

- Few visitors: use task-visitor runs and transcripts, not heatmaps.
- Arabic and English audiences differ: test both; never assume
  findings carry over.
- If a theme only appears in one source, mark it a lead, not a
  finding.
- Model runs are evidence of where a task breaks, never of what
  people feel or say. A persona-style "synthetic user" interview or
  simulated panel is not a task-visitor run: use it only to draft
  hypotheses; it tends to give shallow or over-friendly answers
  [S116]. Label it "unvalidated". A task-visitor finding is a lead
  until analytics, recordings or notes the client holds agree; then
  it is a finding. Never show model output to a client as customer
  voice.

## Failure modes

- Watching recordings with a fixed answer in mind.
- Reading a heatmap from 200 views.
- Treating a model run as a person's voice.
- Sharing personal details from recordings or transcripts outside the
  team.

## What to check first

Whether the tool is installed on every page and language version, and
whether it masks form fields.
