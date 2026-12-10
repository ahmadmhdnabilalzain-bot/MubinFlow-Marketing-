# Account-health scorecard (one page)

Verified: 2026-12-10

Use on an inherited or quarterly-reviewed account, to give a client one
page: a score out of 100, the three worst findings and the order of fixes.
Do not use it as a substitute for the full [audit](../playbooks/audit.md);
it is the cover page of one. Weights are judgment, not a Google or Meta
figure; say so on the page [judgment].

## How to score

Score four blocks. Each line is pass (full points), part (half) or fail
(zero), decided on evidence the agent can show: an export, a setting or a
report. No evidence means fail, with "not seen" written beside it. A line that
cannot apply (no Meta account) drops out and its block is scaled to its
full points.

### Signals: 30 points

- Primary conversion is a business outcome, not a page view (8).
- Offline or CRM outcomes imported weekly or sooner
  ([signals](conversion-signals.md)) (7).
- Tag and server events match, no duplicates (5).
- Call and WhatsApp conversions tracked with a duration or reply rule
  (5).
- Consent mode or consent state passed where the site shows a banner (5).

### Structure: 25 points

- Campaigns split only by goal, budget, language or margin
  ([structure](structure.md)) (8).
- Brand and non-brand separated, brand exclusions on in automated
  campaigns (6).
- Arabic and English ads in separate ad groups with page language to
  match (5).
- No campaign limited by budget with a target above break-even (6).

### Creative supply: 20 points

- Responsive search ads have 8 or more distinct headlines each, and no
  ad group relies on pinned lines other than legal text (5).
- Each Meta ad set has genuinely different concepts, not copies
  ([Meta in the Andromeda era](../playbooks/meta-andromeda.md)) (6).
- A fresh concept enters each four-week window per major campaign (5).
- Generated assets and enhancements reviewed against the client's
  approved claims (4).

### Waste: 25 points

- Search terms: under 20% of spend on irrelevant queries over 28 days
  (8) [judgment].
- Negative list attached and updated in the last 30 days (5).
- Automation controls recorded: AI Max, text customisation, final URL
  expansion states written in the build (6).
- No auto-applied recommendations on bids, budgets or keywords (6).

## Bands and what to say

- 80 to 100: healthy; fix the failed lines in the next cycle.
- 60 to 79: workable; fix signals first, because every other block is
  guesswork without them.
- Under 60: stop adding spend; fix signals and waste before any test.

Write the three lowest-scoring lines with their evidence, the fix, who
does it and by when. Done when a client reader can act without opening
the account.

## Worked mini-example: Daleel Home Care, inherited account

The old account has one campaign, broad keywords, no negatives and
untracked calls. Signals: page views only as the goal (0), no CRM import
(0), no matched events (0, none seen), calls untracked (0), consent not
seen (0): 0 of 30. Structure: one campaign (0), brand mixed (0), one
language (part, 2.5), no budget limit seen but no target either (3):
5.5 of 25. Creative: Meta line does not apply, so the block is out of 14: 4
headlines (part, 2.5), no fresh concepts (0), no review (0) is 2.5 of 14,
scaled to 3.6 of 20. Waste: not measured because search terms were
not exported (0), no negatives (0), no controls recorded (0), no
recommendations auto-applied seen (6): 6 of 25. Total 15 of 100. The
page says: fix signals before any spend; the audit is the next step. This
is fictional.

## Failure modes

- A high score on a structure that does not match the goal: weights reward
  hygiene, not fit. Read the score beside the break-even gap.
- Scoring from a screenshot of a dashboard rather than an export.
