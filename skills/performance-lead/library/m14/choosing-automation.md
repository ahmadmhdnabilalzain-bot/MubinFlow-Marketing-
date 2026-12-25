# Choosing automation or manual control, per platform

Verified: 2026-12-14 (vendor pages read today: [S18202], [S18224],
[S18201], [S18213], [S18203]; Snapchat and LinkedIn lines stay
[unverified]). Read when a client or vendor says "let the AI
run it" or "turn automation off". The thresholds for switching on
sit in [automation governance][gov] and the accept-or-constrain
steps in [the playbook][acc]; bidding in [bidding](../l1/bidding.md) and
Performance Max in [pmax](../l1/pmax.md). This file is the fit table and
the written why-not.

## Rule

Automation is a tool with an entry price in data, budget and
tracking quality [judgment]. Choose it when the price is paid and the risk is
bounded; choose manual control where the platform cannot learn or
the client cannot bear a wrong spend. Write the why-not for the
nearest alternative in every brief; "the platform recommends it" is
not a reason.

## Fit and misfit by platform

- Google Search, 40 or more tracked results a month [judgment]: Smart
  Bidding fits (see bidding). Google judges a strategy over at least 30
  conversions, 50 for Target ROAS [S18202], and Search Target ROAS asks
  for 15 conversions in the past 30 days [S18224]. Misfit: values not passed,
  or tracking in
  doubt. Manual with a CPC cap fits a new account or a regulated
  category where every query needs a human read.
- Performance Max: fits a shop with a clean feed, values and
  enough volume; brand exclusions on. Misfit: a lead business with
  poor lead feedback, where it chases cheap low-quality forms.
- Meta Advantage+ and broad audiences: fit when creative varies
  and the pixel and conversions API give a quality signal. Misfit:
  a small audience (a niche B2B list) or a regulated claim that
  needs placement control.
- TikTok and Snapchat auto-bid: fit a launch with enough budget
  to pass learning (TikTok: volatility falls after about 25 results or
  7 days [S18213]; Meta: about 50 results in the week after an edit
  [S18201]); misfit under the learning budget (the check
  runs on your text: `../../scripts/learning-feasibility.mjs`).
- LinkedIn: auto-bid with cost cap fits when the audience is large
  enough; misfit under a small matched audience.
- Programmatic: automated bidding fits only with verified supply
  and a vendor report you can read; misfit with a black-box fee.

## Control you keep (always)

Budget cap, brand and exclusion lists, location, language, the
conversion definition, a weekly review and a written rollback.
Never hand the platform the conversion definition.

## Trap and depart

Trap: judging an automated campaign on platform-reported results
that count its own assisted conversions. Depart from automation when
learning limited persists for two periods, when the account's
margin varies by product and cannot be fed to the bid, or when the
client's category rules need review per ad.

## Choosing, written down

- Shop, AED 12,000 a month, clean feed. Fits: Performance Max with
  a margin-band target. Does not fit: standard Shopping only
  (loses placements). Near alternative: standard Shopping with
  Target ROAS: more control, less reach.
- Law firm, 15 leads a month. Fits: Maximize Conversions after
  tracking is verified; manual before. Does not fit: Target CPA
  (too little data). Near alternative: manual CPC, slower to learn.
- Clinic with strict claims. Fits: manual placements, client ad
  approval. Does not fit: full Advantage+ creative generation.
  Near alternative: Advantage+ audience with fixed creative.

[gov]: ../../frameworks/automation-governance.md
[acc]: ../../playbooks/accept-or-constrain-automation.md
