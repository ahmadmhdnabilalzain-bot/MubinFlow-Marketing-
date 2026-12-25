# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <scratch-dir>`.

## How it was counted, and how far to trust it

- **Calls are counted on the tools rows and the two host rows.** Every
  probe's model stand-in is wrapped in one counter
  (`tools/talk-probes/calls.mjs`); each answered call is logged between
  the moves of the talk. A call belongs to the turn it came before.
  Calls made while a talk is open count, the maker's rework too. Some
  of that rework happened before there were talks, so a row such as
  `second-read` overstates what the talk itself adds.
- **The app rows are turns, not calls.** Their probes mostly play each
  seat by hand as a task run, so there is no model stand-in to count.
- "Per round" is what followed one "not yet" up to the next. "Most" is
  three rounds, the manager's ruling and both confirming.
- Compared with main (918e661a94): **not measured**. Main has no talk
  channels and no probes, so nothing there could be run the same way. The
  host's checked read-back page is not on main. In main's search order
  (read, not run) the senior was already asked again after a return, with
  no answer from the maker.
- **Which rows one order passes is a judgement** (from each row's
  purpose, listed in `tools/lib/talk-orders.json`), not a measured order.
  The app's own channels are totalled apart.
- Money is the median recorded call of each model times the calls. Those
  records are whole tool runs with large cached context, not short
  confirmations, so the money is likely high. No talk call has been
  recorded live yet.
- Prices are `tools/lib/usage-prices.json`: a cached read is a twentieth
  of the input price.

Counted at 43760762e2. 60 of 60 rows ran.

## Totals for one typical order

| Order | All is well | One round each | Most | Turns |
|---|---|---|---|---|
| website | 11 ($2.06) | 60 ($11.77) | 186 ($36.94) | 15/183 |
| logo | 3 ($0.64) | 24 ($4.85) | 72 ($14.54) | 4/68 |
| social, 12 still posts | 13 ($2.21) | 126 ($24.99) | 486 ($98.10) | 15/471 |

Rows left out of each total because their probe stops short:

- website: none
- logo: none
- social, 12 still posts: none

## The app's own channels, one talk each

A separate total, not part of the orders above. **These are turns, not
calls** (see above).

| Row | All is well | One round | Most | Turns |
|---|---|---|---|---|
| intake-watch | 0 ($0.00) | 2 ($0.43) | 5 ($1.06) | 0/5 |
| intake-review | 0 ($0.00) | 2 ($0.43) | 9 ($1.92) | 0/9 |
| consult | 1 ($0.17) | 3 ($0.50) | 8 ($1.33) | 1/8 |
| meeting-decisions | 1 ($0.21) | 3 ($0.64) | 8 ($1.70) | 1/8 |
| meeting-action | 0 ($0.00) | 2 ($0.43) | 9 ($1.92) | 0/9 |
| council | 1 ($0.17) | 3 ($0.50) | 8 ($1.33) | 1/8 |
| hand-over | 1 ($0.21) | 3 ($0.64) | 8 ($1.70) | 1/8 |
| review-point | 0 ($0.00) | 2 ($0.43) | 9 ($1.92) | 0/9 |
| return | 0 ($0.00) | 2 ($0.33) | 9 ($1.50) | 0/9 |
| all of them | 4 ($0.76) | 22 ($4.31) | 73 ($14.38) | 4/73 |

## Price of one call

Medians of the recorded calls; the last column is one call.

| Model | Calls | In (cached) | Out | Per call |
|---|---|---|---|---|
| opus-5-6 | 313 | 183182 (162305) | 2628 | $0.259 |
| sonnet-5-6 | 934 | 180656 (160043) | 2513 | $0.120 |

## Rows

"Opens": work (a talk every time), ask (on a question), refusal.
Calls and turns are extra ones, as all well/per round/most. A dash: no
call counted on this row, the totals use its turns.

| Row | Opens | Calls | Turns | Seats |
|---|---|---|---|---|
| consult | ask | -/-/- | 1/2/8 | ms-S cw-S md-O |
| escalation | ask | -/-/- | 1/2/8 | cd-O cw-S md-O |
| hand-over | work | -/-/- | 1/2/8 | cd-O cw-S md-O |
| review-point | refusal | -/-/- | 0/2/9 | ms-S cd-O md-O |
| override | refusal | -/-/- | 1/0/1 | am-S cd-O |
| return | refusal | -/-/- | 0/2/9 | ms-S am-S md-O |
| meeting-decisions | work | -/-/- | 1/2/8 | cd-O cw-S md-O |
| meeting-action | refusal | -/-/- | 0/2/9 | cw-S cd-O md-O |
| council | work | -/-/- | 1/2/8 | a-x b-x md-O |
| floor-guide | refusal | -/-/- | 0/2/9 | cd-O wd-S md-O |
| team-queue | work | -/-/- | 1/2/8 | am-S om-S md-O |
| open-talk | ask | 1/2/8 | 1/2/8 | wd-S cw-S md-O |
| loop-review | work | 1/2/9 | 1/2/8 | cw-S qr-S md-O |
| rule-read | refusal | 0/2/9 | 0/2/9 | cw-S qr-S md-O |
| approval-return | refusal | 0/3/10 | 0/2/9 | cw-S cd-O md-O |
| approval-consult | ask | 1/2/8 | 1/2/8 | cw-S cd-O md-O |
| second-read | refusal | 0/7/14 | 0/2/9 | om-S md-O |
| page-review | refusal | 0/2/9 | 0/2/9 | wd-S cd-O md-O |
| copy-review | work | 1/2/9 | 1/2/8 | cw-S cd-O md-O |
| site-return | work | 0/2/8 | 1/2/8 | cw-S gr-S cd-O |
| arabic-pass | work | 1/2/9 | 1/2/8 | ae-S cw-S cd-O |
| site-legal | work | 1/2/8 | 1/2/8 | ae-S cw-S cd-O |
| concept-judge | refusal | 0/1/6 | 0/2/9 | cd-O ms-S md-O |
| cards-review | work | 0/4/11 | 1/2/8 | cw-S gd-O cd-O |
| picture-judge | refusal | 0/2/9 | 0/2/9 | gs-O cd-O md-O |
| people-judge | refusal | 0/2/9 | 0/2/9 | gs-O qr-S md-O |
| app-look | work | 1/2/8 | 1/2/8 | gd-O cd-O md-O |
| film-seats | work | 0/2/7 | 1/2/8 | cw-S cd-O md-O |
| film-bar | work | 0/1/5 | 1/2/8 | fe-S cd-O md-O |
| stranger-buyer | work | 0/2/7 | 1/2/8 | cw-S cd-O md-O |
| direction | work | 1/2/8 | 1/2/8 | cd-O cw-S md-O |
| read-back | work | 1/2/8 | 1/2/8 | qr-S am-S md-O |
| build-compare | work | 0/2/7 | 1/2/8 | wd-S cd-O md-O |
| screen-choice | work | 1/4/12 | 1/2/8 | qr-S cd-O md-O |
| wish-check | work | 0/1/6 | 1/2/8 | cw-S cd-O md-O |
| document-sheet | work | 1/2/8 | 1/2/8 | co-O am-S md-O |
| comment-reading | work | 1/2/8 | 1/2/8 | am-S cw-S md-O |
| study-sheet | work | 1/2/8 | 1/2/8 | fe-S ma-S md-O |
| guide-research | work | 1/2/8 | 1/2/8 | gs-O fe-S cd-O |
| interaction-score | work | 1/2/8 | 1/2/8 | cd-O qr-S md-O |
| module-review | work | 1/2/8 | 1/2/8 | wd-S qr-S om-S |
| interaction-trial | work | 1/1/6 | 1/2/8 | wd-S cd-O md-O |
| media-review | work | 0/0/3 | 1/2/8 | cmp-S cd-O md-O |
| pair-judge | work | 0/1/5 | 1/2/8 | ld-S cd-O md-O |
| lettering-judge | work | 1/2/8 | 1/2/8 | gd-O cd-O md-O |
| intake-review | refusal | -/-/- | 0/2/9 | co-O am-S md-O |
| floor-judge | work | -/-/- | 1/2/8 | wd-S cd-O md-O |
| arabic-approve | refusal | -/-/- | 0/2/9 | cw-S ae-S cd-O |
| attempt-judge | refusal | -/-/- | 0/2/9 | gs-O qr-S md-O |
| reader-panel | refusal | -/-/- | 0/2/9 | cw-S ae-S cd-O |
| read-back-page | refusal | 0/2/9 | 0/2/9 | co-O am-S md-O |
| search-change-set | work | 1/2/8 | 1/2/8 | ss-S pl-S md-O |
| ad-reading | refusal | -/-/- | 0/2/9 | cw-S qr-S md-O |
| intake-watch | refusal | -/-/- | 0/2/5 | co-O am-S md-O |
| lesson | work | -/-/- | 1/2/8 | am-S cd-O md-O |
| build-review | refusal | -/-/- | 0/2/9 | wd-S qr-S om-S |
| support | work | -/-/- | 1/2/8 | md-O om-S |
| studies-choice | work | 1/2/8 | 1/2/8 | cd-O wd-S md-O |
| make-return | refusal | 0/3/9 | 0/2/9 | co-O am-S md-O |
| concept-edit | work | 1/2/8 | 1/2/8 | cw-S cd-O md-O |

Turns with no call logged since the move before. The words came from a
call logged against a neighbouring turn, from a verdict the step had
already asked for, or from code. None adds a call of its own:

- second-read: again
- page-review: again
- concept-judge: again
- cards-review: again
- picture-judge: again
- people-judge: again
- film-seats: again
- film-bar: again
- stranger-buyer: again
- build-compare: again
- wish-check: again
- interaction-trial: answer
- media-review: again, answer
- pair-judge: again
- make-return: again, answer

Seats and their models (org/runtime.json; O Opus, S Sonnet):

- am-S account-manager (sonnet 5.6)
- a-x alpha (stand-in seat, no model)
- ae-S arabic-editor (sonnet 5.6)
- b-x beta (stand-in seat, no model)
- co-O client-onboarding (opus 5.6)
- cmp-S compositor (sonnet 5.6)
- cw-S copywriter (sonnet 5.6)
- cd-O creative-director (opus 5.6)
- fe-S film-editor (sonnet 5.6)
- gs-O generation-specialist (opus 5.6)
- gd-O graphic-designer (opus 5.6)
- gr-S gulf-reader (sonnet 5.6)
- ld-S logo-designer (sonnet 5.6)
- md-O managing-director (opus 5.6)
- ma-S marketing-analyst (sonnet 5.6)
- ms-S marketing-strategist (sonnet 5.6)
- om-S operations-manager (sonnet 5.6)
- pl-S performance-lead (sonnet 5.6)
- qr-S quality-reviewer (sonnet 5.6)
- ss-S seo-specialist (sonnet 5.6)
- wd-S web-developer (sonnet 5.6)
