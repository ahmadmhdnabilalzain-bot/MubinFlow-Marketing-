# Generation pass rate and revisions

Use to set the allowance on every generation line. Owner rule (LEDGER
4de): the plan assumes 90% of generations pass first time, so a
generation line is its published unit cost x 1 / 0.9 (about 1.11).

## What counts as a generation
Higgsfield stills and film seconds, ElevenLabs speech and music.
Claude and Gemini text runs are counted once from their steps
([counts](token-budgets.md)) and carry no allowance.

## Rule
- Line cost = quantity x published unit price x 1.11 (1 / 0.9).
- No other retry factor and no revision allowance on generation.
  Planned coverage (several takes a shot) is not a retry factor: it
  is counted as seconds generated first and then divided by 0.9
  ([coverage](coverage-and-film-seconds.md)).
- A failed or moderated request is not charged
  ([rate card](rate-card.md), [S11]); do not plan on it either.
- A generation step is still capped at two attempts by the engine
  ([media generation](../../media-generation/SKILL.md)); the 90% plan
  sits inside that cap.

## The free revision: on the agency, never a line (LEDGER 4gg)
Every piece carries one free minor revision. It is on the agency:
the owner's fixed price is what covers it. So the sheet and the quotation hold
no revision line and no allowance for it. Do not add
it to the 1 / 0.9 allowance either: that stays as the pass-rate plan
for the first delivery. The agency's job is to avoid the revision
(`skills/creative-director/frameworks/first-time-right.md`);
a reshoot is never in it, it is a change order, paid first.

## Paid revision rounds beyond the free one
If the package sells more rounds, add a line per round type
with its own count: rounds x the runs and generations a round
repeats, priced like the original. Default sheets show "none". The
default of two rounds in a proposal is a package term; when it is
sold, the sheet carries it as its own line. Only a sold round is a
line; the free one never is.

## When the standard move is wrong
- A hard subject (food, hands, crowds) with a measured pass rate under
  90% on the account: the price does not move. The sheet keeps 1 / 0.9;
  the shortfall is raised as a readiness issue (below) and costs the
  agency margin until the subject is fixed.

## Failure modes
- Applying 1.11 to text runs, which double counts.
- Folding revision rounds into the allowance.
- Wrong answer: "a free-revision line on the sheet". The free
  revision is on the agency, covered by the fixed price; a line, a factor or
  a quotation row for it is a mistake.

## Reading a measured rate
- Rule: the plan is 90% (1 / 0.9 = 1.111) until the account has a
  measured rate on a subject. Start: count first-time passes over
  generations for the last 60 requests of that subject, failed and
  moderated ones excluded because they are not charged [S11].
- Depart: a measured rate under 85% on 20 or more generations is
  raised as a readiness issue: send the Operations Manager and the
  Generation Specialist the subject, the count, the rate and the
  month's extra cost. It never changes the price, the price or
  the sheet's 1 / 0.9 (price rule, LEDGER 4ch). Over 95% does not
  lower a quote: the plan stays 90% so the margin is not spent in
  advance `[judgment]`.
- Worked: 24 food stills, 19 first-time passes = 79%. Plan 1.111 a
  line; measured 1.266. Ticket: "food stills 79% on 24; extra about
  14% on those lines; price unchanged". The quote stays as the owner's fixed
  price.
- Trap: dividing by a pass rate twice (once in coverage seconds, once
  on the line). Coverage counts seconds first; 0.9 is applied once.
- The same range feeds margin at risk: the P80 cost less the plan
  ([simulation](../library/m5/cost-simulation.md)). It is a reporting
  figure; no allowance is added to the sheet for it.

## Choosing
- 1 / 0.9 on the line: every generation line, always.
- A measured rate shown beside it: a hard subject with 20 or more
  generations of history.
- A contingency line: not on the sheet (LEDGER 4ch); only a shoot
  budget kept apart carries one.
- Near alternative, a retry cap of two with 1.5 x: more cautious,
  but it overprices easy subjects; not chosen.
