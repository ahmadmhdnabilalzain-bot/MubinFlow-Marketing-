# Generation pass rate and the free revision

Use to set the allowance on every generation line. Owner rule (LEDGER
4de): the plan assumes 90% of generations pass first time, so a
generation line is its published unit cost x 1 / 0.9 (about 1.11).

## What counts as a generation
Higgsfield stills and film seconds, ElevenLabs speech and music.
Claude and Gemini text runs are counted once from their steps
([counts](token-budgets.md)) and carry no allowance.

## Rule
- Line cost = quantity x published unit price x 1.11 (1 / 0.9).
- No other retry factor and no revision multiplier on generation:
  the free revision below is its own line, never a factor.
  Planned coverage (several takes a shot) is not a retry factor: it
  is counted as seconds generated first and then divided by 0.9
  ([coverage](coverage-and-film-seconds.md)).
- A failed or moderated request is not charged
  ([rate card](rate-card.md), [S11]); do not plan on it either.
- A generation step is still capped at two attempts by the engine
  ([media generation](../../media-generation/SKILL.md)); the 90% plan
  sits inside that cap.

## The free revision: one cost line (LEDGER 4de, 4ez step 12, 4fu)
Every piece carries one free minor revision, and money is taken in
advance, so the sheet books it as cost: it can happen.
- Per piece, one line: the cost of re-making the piece's costliest
  single element once. Take the element's text runs and its
  generations, priced like the original; generation lines at 1 / 0.9.
- Picture: its Claude run plus one still. Carousel: the Claude run
  plus one slide's still. Film: the Claude film run, the film read
  and the film seconds as the sheet bills them (coverage included
  when the sheet carries it), not its stills, voice or music. A
  sheet with one take a shot bills the first-pass seconds only.
- Lines per type: count x revision cost. The total goes inside the
  agency total that is multiplied by 5. The client never sees it.
- Never a reshoot or any field-work line: a reshoot is a change
  order, paid first ([field-work card](field-work-card.md)).
- It stays apart from the 1 / 0.9 allowance: not folded into it and
  not replacing it. The original line keeps its 1 / 0.9.
- Worked, a 20-second film, one take a shot: 7.46 + 0.03 + 20 x
  0.6518 / 0.9 (14.48) = USD 21.97. A picture: 4.44 + 0.11 = 4.55.

## Paid revision rounds beyond the free one
If the package sells more rounds, add a line per round type with its
own count: rounds x the runs and generations a round repeats, priced
like the original. The default of two rounds in a proposal is a
package term; when it is sold, the sheet carries it as its own line,
apart from the free-revision line.

## When the standard move is wrong
- A hard subject (food, hands, crowds) with a measured pass rate under
  90% on the account: the sheet may show the measured rate as a named
  change from the owner's plan; the Managing Director is told.

## Failure modes
- Applying 1.11 to text runs, which double counts.
- Folding the free revision or a paid round into the allowance.
- A sheet with no free-revision line, or one that includes a reshoot.
- Pricing the revision at the film's stills, voice and music: it is
  the costliest element only.
