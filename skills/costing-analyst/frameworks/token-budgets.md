# Token counts

Use to size Claude cost for each agent run. Tokens are counted from
the playbook the agent runs, never guessed, and priced at the
published rate ([rate card](rate-card.md)). Model: the one in
`org/runtime.json` after LEDGER 4hg: Sonnet 5.6 (USD 2 in, 10 out per
million) for most agents, Opus 5.6 (4 / 20) for the Managing
Director, Account Manager, Client Onboarding, Creative Director,
Generation Specialist, Sound Designer and Graphic Designer [S1]. The USD figures
in "Runs counted" and "Posts and months" below are at Fable 5.2
(8 / 40), superseded 2026-12-14: re-price the counted tokens at the
agent's model. The token counts stand.

## Counting method
1. Take the playbook the post type runs (the table names the task).
   Steps = its numbered steps; each step is one model turn.
2. Input of each turn = the pack's SKILL.md + the playbook + the
   client brief + everything the run has written so far; the
   frameworks and checklists the playbook links are added from the
   second turn. No cache credit is taken (the published cache rates
   [S1] are not assumed).
3. Output of the run = the size of the output template the playbook
   names (its artifact), spread evenly over the steps.
4. Characters become tokens at 3 characters a token: prose in the
   newer tokenizer yields about 30% more tokens than older ones [S1],
   which puts English at about 3 characters. This conversion is the
   one assumption; the counts are of characters in the real files on
   the sheet date.
5. Brief = the fixture client's section (667 tokens).
6. Cost = (input x in-rate + output x out-rate) / 1,000,000, the
   rates of the agent's model (8 / 40 on Fable 5.2: superseded). One
   run is counted once: the 90% first-time rate applies to
   generations, not to these text runs
   ([retries](retries-and-rejects.md)).

## Tool-use and server-tool overhead [S35490] [S35491] [S35492]
Read 2026-12-14. A run that sends tools adds tokens the counted runs
below do not hold. Add them per turn that sends tools.
- Tool-use system prompt: 287 tokens a turn on Opus 5.6, Sonnet 5.6
  (read 2026-12-21; 286 on Haiku 5.5) with tool choice auto or none;
  406 on Haiku 5.5 with any or tool (Opus 5: 286 and 406; Sonnet 5:
  354 and 474). The page has no row for Fable 5.2: carry 286 as
  `[unverified]` and say so.
- Tool names, descriptions and schemas, and every tool_use and
  tool_result block, are input tokens too: count them from the files.
- Web search is charged on top of tokens: USD 10 per 1,000 searches
  (USD 0.01 a search), plus the results as input tokens, re-read on
  every later turn. A failed search is not billed. Web fetch has no
  extra charge, tokens only (cap it with max_content_tokens). Code
  execution is free beside web search or fetch from the 20260209
  tool versions; alone it is billed by time (5-minute minimum, 1,550
  free hours a month, then USD 0.05 an hour a container).
- Worked: a 10-step run, 4 searches, 12,000 result tokens landing at
  turn 3 and re-read in turns 3 to 10 (8 turns): overhead 2,860 +
  96,000 = 98,860 input x 8 / 1,000,000 = USD 0.791, plus 4 x 0.01 =
  USD 0.04; the run adds USD 0.831 to the line.
- Trap: pricing the search fee and forgetting the re-read results,
  which are about 95% of that line.

## Runs counted (sheet date 2026-12-10, USD at Fable 5.2, superseded)
- Copywriter, social captions: 10 steps, in 96,962, out 2,192, USD 0.863
- Copywriter, reel scripts: 10 steps, in 122,436, out 2,192, USD 1.067
- Arabic Editor, written copy: 9 steps, in 42,258, out 578, USD 0.361
- Arabic Editor, voice script: 7 steps, in 31,375, out 578, USD 0.274
- Gulf Arabic Reader, read a piece: 9 steps, in 53,145, out 578, USD 0.448
- Creative Director, review decision: 9 steps, in 66,080, out 1,280, USD 0.580
- Quality Reviewer, accept a picture: 7 steps, in 58,494, out 741, USD 0.498
- Quality Reviewer, audit a film: 11 steps, in 125,566, out 988, USD 1.044
- Social Media Manager, schedule: 8 steps, in 52,920, out 753, USD 0.453
- Graphic Designer, plan a piece: 9 steps, in 65,175, out 1,714, USD 0.590
- Graphic Designer, carousel: 10 steps, in 56,901, out 1,714, USD 0.524
- Generation Specialist, picture: 7 steps, in 75,238, out 1,219, USD 0.651
- Generation Specialist, full film: 11 steps, in 93,065, out 1,219, USD 0.793
- Film Editor, rough cut: 12 steps, in 134,784, out 1,195, USD 1.126
- Sound Designer, sound pass: 10 steps, in 76,101, out 1,275, USD 0.660
- Colourist, grade generated: 8 steps, in 37,902, out 1,054, USD 0.345
- Compositor, graphics over film: 7 steps, in 33,780, out 886, USD 0.306
- Strategist, content pillars: 8 steps, in 84,085, out 771, USD 0.704
- Analyst, monthly report: 10 steps, in 72,544, out 944, USD 0.618
- Account Manager, monthly report: 8 steps, in 48,878, out 822, USD 0.424
- Creative Director, direction: 10 steps, in 157,682, out 1,066, USD 1.304
- Social Media Manager, calendar: 10 steps, in 97,763, out 1,626, USD 0.847
- Operations Manager, cost control: 7 steps, in 75,767, out 1,265, USD 0.657

## Posts and months built from the runs
- Picture: Copywriter captions, Arabic Editor, Gulf Reader, Creative
  Director, Quality Reviewer (picture), Social Media Manager, Graphic
  Designer, Generation Specialist: USD 4.44.
- Carousel: the same with the carousel Graphic Designer run: USD
  4.38.
- Film: Copywriter scripts, Editor (copy and voice), Reader, Creative
  Director, Quality Reviewer (film), Social Media Manager, Generation
  Specialist, Film Editor, Sound Designer, Colourist, Compositor: USD
  7.46.
- Month: Strategist, Analyst, Account Manager, Creative Director,
  calendar, Operations Manager: USD 4.55.

## Gemini film read (Gemini 4 Carbon, USD 4 in, 20 out per million)
Input = the film at 100 tokens a second (20 s = 2,000) [S5] + the
read method file; output = the film-review template. One read a film:
3,115 in, 988 out = USD 0.032.

## Failure modes
- A playbook changes size: re-count on the sheet date.
- A third round the client asks for is refused plainly (4qr); new work is a new
  order, paid first,
  a separate line with its own count, never folded into these runs.
- A new model in `org/runtime.json`: re-price every run. The
  stored per-package figure is in [agent work](average-agent-work.md).

## Which model, cache and batch, read 2026-12-14 [S1]
- Model: the one `org/runtime.json` gives the agent (4db: best model
  for the kind of step). Opus 5.6 (4 / 20), Sonnet 5.6 (2 / 10) and
  Haiku 5.5 (0.10 / 0.50) are on the page; none is chosen to save
  money on a line.
- Cache: a write costs 1.25 x input for five minutes, 2 x for one
  hour; a hit costs 0.025 x on Fable (USD 0.20) [S1]. The sheet takes
  no cache credit: whether a run's repeated pack text is a hit depends
  on gaps between turns and is measured in the run log, not planned.
- Batch: 50% off for work that can wait [S1]. Not used: the runs are
  inside a client's cycle and the sheet does not assume the discount.
- Where the log later shows hits, the saving is margin, never a lower
  quote: price stays the owner's fixed price on the counted figure.

## Rule, start, depart, trap
- Rule: tokens are counted from the real files; one assumption (3
  characters a token) is named. Start: the counted run. Depart: when
  a model or a playbook changes size, re-count. Trap: counting the
  brief once while each turn re-reads it.

## Choosing
- Counted runs: every quote. Does not fit: a run with no playbook;
  use the nearest counted run and tag it
  ([run counts](service-run-counts.md)).
- Measured logs: the monthly variance check, never a quote.
- Near alternative, a flat cost a post: simpler; not chosen because a
  film and a picture differ about fivefold.
