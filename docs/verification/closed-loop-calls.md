# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <scratch-dir>`.

## How it was counted, and how far to trust it

- **Turns were counted, not model calls.** Each row's probe was run with
  stand-in seats and the turns of the talk it left were read; one turn by
  a seat is taken as one call. No shared counter sits on the stand-ins.
  For the read-back page and the search change set, a walk filed earlier
  (`closed-loop-p.md`) logged each stand-in call in the same order. The
  other rows were not checked that way, so read them as a ceiling: where
  a turn is a verdict the step already asked for, the true extra is lower.
- "Per round" is 2 by the rule (the maker answers, the opener reads).
  "Most" is three rounds, the manager's ruling and both confirming.
- Compared with main (918e661a94): **not measured**. Main has no talk
  channels and no probes, so nothing there could be run the same way. The
  host's checked read-back page is not on main. In main's search order
  (read, not run) the senior was already asked again after a return, with
  no answer from the maker.
- **Which rows one order passes is a judgement** (from each row's
  purpose, listed in `tools/lib/talk-orders.json`), not a measured order.
  Our whole-order tests stand most seats in and open only three rows.
  The app's own channels (consult, hand-over, reviews, meetings) are
  left out of these totals: an order made by the coded flow does not
  pass them.
- Money is the median recorded call of each model times the calls. Those
  records are whole tool runs with large cached context, not short
  confirmations, so the money is likely high. No talk call has been
  recorded live yet.
- Prices: the asked $4 in and $20 out (half for Sonnet) match
  `tools/lib/usage-prices.json`. **Cached reads differ**: our table has a
  twentieth of the input price (Opus $0.20 a million), not a tenth
  ($0.40). Both are shown below; the totals use the tenth. No price table
  is under `org/`.

Counted at 5c1d9775d6. 60 of 60 rows ran.

## Totals for one typical order

| Order | All is well | One round each | Most |
|---|---|---|---|
| website | 15 ($3.60) | 59 ($14.43) | 183 ($45.11) |
| logo | 4 ($1.01) | 20 ($4.91) | 68 ($16.51) |
| social, 12 still posts | 15 ($3.60) | 123 ($31.95) | 471 ($123.97) |

Rows left out of each total because their probe stops short:

- website: none
- logo: none
- social, 12 still posts: none

## Price of one call

Medians of the recorded calls; the last two columns are one call.

| Model | Calls | In (cached) | Out | Tenth | Ours |
|---|---|---|---|---|---|
| opus-5-6 | 313 | 183182 (162305) | 2628 | $0.291 | $0.259 |
| sonnet-5-6 | 934 | 180656 (160043) | 2513 | $0.138 | $0.120 |

## Rows

"Opens": work (a talk every time), ask (on a question), refusal. The
three numbers are extra calls: all well, per round, most. A row marked *
fails its own probe check before the ruling, so its most is unknown.

| Row | Opens | Well | Round | Most | Seats |
|---|---|---|---|---|---|
| consult | ask | 1 | 2 | 8 | ms-O cw-S md-O |
| escalation | ask | 1 | 2 | 8 | cd-O cw-S md-O |
| hand-over | work | 1 | 2 | 8 | cd-O cw-S md-O |
| review-point | refusal | 0 | 2 | 9 | ms-O cd-O md-O |
| override | refusal | 1 | 0 | 1 | am-S cd-O |
| return | refusal | 0 | 2 | 9 | ms-O am-S md-O |
| meeting-decisions | work | 1 | 2 | 8 | cd-O cw-S md-O |
| meeting-action | refusal | 0 | 2 | 9 | cw-S cd-O md-O |
| council | work | 1 | 2 | 8 | a-x b-x md-O |
| floor-guide | refusal | 0 | 2 | 9 | wd-S cd-O md-O |
| team-queue | work | 1 | 2 | 8 | am-S om-S md-O |
| open-talk | ask | 1 | 2 | 8 | wd-S cw-S md-O |
| loop-review | work | 1 | 2 | 8 | cw-S qr-O md-O |
| rule-read | refusal | 0 | 2 | 9 | cw-S qr-O md-O |
| approval-return | refusal | 0 | 2 | 9 | cw-S cd-O md-O |
| approval-consult | ask | 1 | 2 | 8 | cw-S cd-O md-O |
| second-read | refusal | 0 | 2 | 9 | om-S md-O |
| page-review | refusal | 0 | 2 | 9 | wd-S cd-O md-O |
| copy-review | work | 1 | 2 | 8 | cw-S cd-O md-O |
| site-return | work | 1 | 2 | 8 | cw-S gr-S cd-O |
| arabic-pass | work | 1 | 2 | 8 | ae-S cw-S cd-O |
| site-legal | work | 1 | 2 | 8 | ae-S cw-S cd-O |
| concept-judge | refusal | 0 | 2 | 9 | cd-O ms-O md-O |
| cards-review | work | 1 | 2 | 8 | cw-S gd-O cd-O |
| picture-judge | refusal | 0 | 2 | 9 | gs-O cd-O md-O |
| people-judge | refusal | 0 | 2 | 9 | gs-O qr-O md-O |
| app-look | work | 1 | 2 | 8 | gd-O cd-O md-O |
| film-seats | work | 1 | 2 | 8 | cw-S cd-O md-O |
| film-bar | work | 1 | 2 | 8 | fe-O cd-O md-O |
| stranger-buyer | work | 1 | 2 | 8 | cw-S cd-O md-O |
| direction | work | 1 | 2 | 8 | cd-O cw-S md-O |
| read-back | work | 1 | 2 | 8 | qr-O am-S md-O |
| build-compare | work | 1 | 2 | 8 | wd-S cd-O md-O |
| screen-choice | work | 1 | 2 | 8 | qr-O cd-O md-O |
| wish-check | work | 1 | 2 | 8 | cw-S cd-O md-O |
| document-sheet | work | 1 | 2 | 8 | co-O am-S md-O |
| comment-reading | work | 1 | 2 | 8 | am-S cw-S md-O |
| study-sheet | work | 1 | 2 | 8 | fe-O ma-S md-O |
| guide-research | work | 1 | 2 | 8 | gs-O fe-O cd-O |
| interaction-score | work | 1 | 2 | 8 | cd-O qr-O md-O |
| module-review | work | 1 | 2 | 8 | wd-S qr-O om-S |
| interaction-trial | work | 1 | 2 | 8 | wd-S cd-O md-O |
| media-review | work | 1 | 2 | 8 | fe-O cd-O md-O |
| pair-judge | work | 1 | 2 | 8 | ld-S cd-O md-O |
| lettering-judge | work | 1 | 2 | 8 | gd-O cd-O md-O |
| intake-review | refusal | 0 | 2 | 9 | co-O am-S md-O |
| floor-judge | work | 1 | 2 | 8 | wd-S cd-O md-O |
| arabic-approve | refusal | 0 | 2 | 9 | cw-S ae-S cd-O |
| attempt-judge | refusal | 0 | 2 | 9 | gs-O qr-O md-O |
| reader-panel | refusal | 0 | 2 | 9 | cw-S ae-S cd-O |
| read-back-page | refusal | 0 | 2 | 9 | co-O am-S md-O |
| search-change-set | work | 1 | 2 | 8 | ss-S pl-S md-O |
| ad-reading | refusal | 0 | 2 | 9 | cw-S qr-O md-O |
| intake-watch | refusal | 0 | 2 | 5 | co-O am-S md-O |
| lesson | work | 1 | 2 | 8 | am-S cd-O md-O |
| build-review | refusal | 0 | 2 | 9 | wd-S qr-O om-S |
| support | work | 1 | 2 | 8 | md-O om-S |
| studies-choice | work | 1 | 2 | 8 | cd-O wd-S md-O |
| make-return* | refusal | 0 | 2 | ? | co-O am-S |
| concept-edit | work | 1 | 2 | 8 | cw-S cd-O md-O |

Seats and their models (org/runtime.json; O Opus, S Sonnet):

- am-S account-manager (sonnet 5.6)
- a-x alpha (stand-in seat, no model)
- ae-S arabic-editor (sonnet 5.6)
- b-x beta (stand-in seat, no model)
- co-O client-onboarding (opus 5.6)
- cw-S copywriter (sonnet 5.6)
- cd-O creative-director (opus 5.6)
- fe-O film-editor (opus 5.6)
- gs-O generation-specialist (opus 5.6)
- gd-O graphic-designer (opus 5.6)
- gr-S gulf-reader (sonnet 5.6)
- ld-S logo-designer (sonnet 5.6)
- md-O managing-director (opus 5.6)
- ma-S marketing-analyst (sonnet 5.6)
- ms-O marketing-strategist (opus 5.6)
- om-S operations-manager (sonnet 5.6)
- pl-S performance-lead (sonnet 5.6)
- qr-O quality-reviewer (opus 5.6)
- ss-S seo-specialist (sonnet 5.6)
- wd-S web-developer (sonnet 5.6)
