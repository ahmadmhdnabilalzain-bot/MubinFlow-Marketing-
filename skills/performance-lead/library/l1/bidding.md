# Bidding: strategies, data needs, targets, margin

Verified: 2026-12-14. Read when a specialist proposes a bid strategy
or a target, when results swing after a change, or when a client
asks for "more volume at the same cost". The thresholds for turning a
strategy on sit in [automation governance][gov] (they win where this
file differs); this file is the choice, the target and the margin rule.

## The strategies

Google's Smart Bidding set: Target CPA, Target ROAS, Maximize
Conversions, Maximize Conversion Value, and enhanced CPC as an option
on manual bids. Click strategies: Maximize Clicks, Target CPC, manual
CPC. Visibility: Target Impression Share. Smart Bidding sets the bid
in each auction from signals such as device, location, time, language
and operating system. The conversion actions to optimise must be set
as Primary [S9002]. Maximize Clicks is the stated fit for a new
campaign without enough conversion data or a pure traffic goal [S9002].

Platform equivalents: TikTok offers Maximum Results (spend-based) and
Target Cost per Result (goal-based) [S9011]; LinkedIn offers maximum
delivery, cost cap and manual [S9012]; DV360 has its own automated
strategies [S9014].

## The ladder (rule)

Move one rung only when the data allows [judgment]:
1. Maximize Clicks or manual with a capped CPC: no conversion data.
2. Maximize Conversions: tracking verified, results arriving.
3. Target CPA: enough results to hold a target (volume in
   [governance][gov]).
4. Maximize Conversion Value, then Target ROAS: only when values are
   real (order value, or lead value tied to later sales).

Starting point for a target: set it at or just above the account's
recent actual, never at the dream number; tighten by 10 to 15 per
cent a step, one step per learning period [judgment]. A target far
below the actual makes the system under-spend.

## Learning and the changes that reset it

Every platform learns after a significant edit. Meta ends it at about
50 results in the week after the edit [S4004]; TikTok advises a daily
budget of 10 times the average daily CPA of the last 7 days to pass
learning under Maximum Results, and a budget of at least 10 times the
bid under Target Cost per Result [S9011]. Rule: one significant edit
per campaign per learning period; log each one. The arithmetic check
runs on your text (`../../scripts/learning-feasibility.mjs`).

## Margin-aware targets (profit bidding)

The break-even cost per result is the contribution margin per result,
not revenue ([unit economics](../../frameworks/unit-economics.md)).
For products with different margins:
1. Group products into three margin bands (custom labels).
2. Target ROAS per band = 1 divided by the band's contribution
   margin, plus the buffer the client accepts for growth.
   Margin 25 per cent gives break-even ROAS 4.0; a 4.5 target leaves
   a 0.5 buffer [judgment].
3. For leads: target CPA = lead-to-sale rate x margin per sale x the
   share of margin the client will spend. Use the sold rate, not the
   form-fill rate ([lead quality](../../playbooks/lead-quality-loop.md)).
Depart: a launch where the client buys customers on purpose; write the
accepted loss and its end date.
Trap: one account-wide ROAS across a catalogue with a 15 and a 60
per cent margin line: the system buys the cheap-margin line.

## Choosing

- New account, no history. Fits: Maximize Clicks with a CPC cap, or manual.
  Does not fit: Target ROAS. Near alternative: Maximize Conversions: no stable
  conversions yet.
- 40 leads a month, tracked. Fits: Maximize Conversions, then Target CPA. Does
  not fit: Target ROAS with no values. Near alternative: Manual CPC: costs
  time, loses signals.
- Shop, values passed, margins differ. Fits: Target ROAS by margin band. Does
  not fit: One blended target. Near alternative: Maximize Value with no target:
  spends the budget at any margin.
- TikTok promo week. Fits: Maximum Results, then hybrid to Target Cost [S9011].
  Does not fit: Target Cost with a tight cap in learning. Near alternative:
  Manual: not offered in the same way.
- LinkedIn lead form, small audience. Fits: Cost cap [S9012]. Does not fit:
  Maximum delivery (spends fast, buys cheap clicks). Near alternative: Manual:
  only where the channel agent checks bids daily.

For each brief write why the nearest option is wrong; "the platform
recommends it" is not a reason.

[gov]: ../../frameworks/automation-governance.md
