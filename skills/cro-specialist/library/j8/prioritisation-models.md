# Prioritisation models: PIE, ICE, PXL and RICE compared

Verified: 2026-12-14; CXL's PXL page and the ICE guide re-read that day
[S8409][S8410]: the variable definitions below match them. Read when a backlog
has more ideas than test slots. The format of a hypothesis is in [hypotheses
and backlog](../../playbooks/hypotheses-and-backlog.md); this file compares
the scoring models and shows where they disagree.

Decision rule: choose one model per client for the whole backlog, write
its definitions, and never re-score a row to change its rank. Scores
order the list; the strength of evidence decides what is tested.

## The three models

- PIE: Potential (how much the page can improve), Importance (how
  valuable its traffic is), Ease; CXL's page defines the three and
  criticises their room for subjective scoring [S8409]. The 1 to 10
  scale and the average are common practice [judgment]; the originator's
  own page could not be read on 2026-12-14 (blocked).
- ICE: Impact, Confidence, Ease, each 1 to 10; created by Sean Ellis;
  averaged, or multiplied so that one low factor drags harder [S8410].
- RICE: Reach (people or events per period, from real metrics), Impact
  on one person (3, 2, 1, 0.5 or 0.25), Confidence (100, 80 or 50 per
  cent), Effort in person-months; score = reach x impact x confidence
  / effort. Intercom's page (read 2026-12-14) says the score is not a
  hard rule: dependencies and table-stakes work may go first, and the
  score makes that trade-off visible [S20400].
- PXL: CXL's binary sheet. Questions such as: is the change above the
  fold; noticeable in under five seconds; does it add or remove anything;
  does it run on a high-traffic page; was it driven by research. Ideas
  from opinion score lower [S8409]. The criteria below are a simplified
  version for the worked table, not CXL's full sheet.

Where scoring fails: Impact and Potential are guesses by whoever scores,
and scorers are drawn to their own ideas. PXL replaces guesses with yes
or no facts, but it favours big visible changes.

## Same five ideas, four rankings (own run, 2026-12-14)

Invented clinic site, same ideas, scores given by one scorer:

| Idea | PIE | ICE avg | ICE x | PXL |
|---|---|---|---|---|
| Hero headline rewrite | 8.67 (1) | 7.00 (2) | 288 (3) | 5 (3) |
| Add WhatsApp button | 7.67 (2) | 7.00 (2) | 315 (2) | 7 (1) |
| Phone number, any format | 7.00 (3) | 8.00 (1) | 504 (1) | 5 (3) |
| Show total price in basket | 6.67 (4) | 6.67 (4) | 280 (4) | 6 (2) |
| Redesign pricing page | 6.67 (4) | 5.33 (5) | 90 (5) | 4 (5) |

The top idea changes with the model: headline under PIE, the phone-field
fix under ICE, the WhatsApp button under PXL. Why: the headline has no
evidence behind it (low ICE confidence, zero PXL research points); the
phone fix has strong evidence but is small and low on the page. Read
the disagreement: the ideas that rank high under all models go first;
the ones that move by three places need their evidence checked.

## Method

1. Fill the evidence column first, with the grade and count (see
   [research-led model](../f5/research-led-model.md)). No evidence: cap
   Confidence at 3 [judgment].
2. Define each scale in one line and write it above the sheet. Two
   scorers score blind, then average; differences of 3 or more points are
   discussed with the evidence.
3. Sort. Take the top five. Add the lane rules: fixes ship without a
   test; large rebuilds need a sample-size line
   ([test statistics](../../frameworks/test-statistics.md)).
4. Re-score each quarter, not each week.

## Choosing

- PIE fits: quick lists for a small page; teams new to scoring.
- ICE fits: growth backlogs with many small ideas and a team that knows
  the metric; use the multiplied form to punish unproven ideas.
- PXL fits: a CRO programme with research behind it and a client that
  needs a defensible order; not for a backlog of one-line fixes.
- RICE fits: a backlog where reach differs a lot between ideas (a
  checkout step against a footer link) and effort is known in weeks.
- None fit: three ideas with a clear order; just decide.

## Trap

Scoring to justify a decision already made; mixing models in one sheet;
treating a 6.7 and a 6.9 as different. Failure modes: no definitions,
one scorer, evidence missing, ranks changed to place a favourite.
