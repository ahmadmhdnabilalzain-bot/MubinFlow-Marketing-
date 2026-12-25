# Playbook: write the measurement plan

## Trigger
A client starts, the goal or budget changes, a channel is added, or an
audit shows no KPI map. The plan is due before media goes live.

## Inputs
The plan is written twice (order of work in the hand-offs standard).
- v1, before the strategy: `client-brief` (goal, baseline) and
  `access-checklist`; no research dossier is needed. Content: what can
  be measured today, the baseline, the tracking audit.
- v2, after the strategy is signed off: `marketing-strategy` (its KPI
  tree is the strategy's, the plan maps it to events and sources) and
  `budget-allocation`. Content: KPI map, events, UTM rules, rhythm.
- The shared [measurement](../../measurement/SKILL.md) pack: KPI
  definitions, event names, UTM and naming conventions.

## Steps
1. **Write the decision list.** Ask the Account Manager which three to
   five decisions the data must support. Done when each decision names
   an owner and a cadence.
2. **Map the strategy's KPIs.** Take each KPI of `marketing-strategy`
   (outcome, drivers, diagnostics); add none. Done when every KPI has
   events, a source and a target.
3. **Set targets with a basis.** Use the client goal for the outcome.
   For drivers use last 90 days of data if it exists; an outside
   benchmark (source, period and sample named) is a sanity check only,
   never the target. Done when each target shows its basis.
4. **Map outcomes to events.** For each outcome list where it is first
   recorded. Phone, WhatsApp, walk-in and CRM outcomes need a capture
   route (see decision rule below). Done when no outcome is "tracked
   somehow".
5. **Specify events and parameters.** Names in snake_case, one meaning
   each, value in AED, currency parameter set. Check limits in the
   [data model](../frameworks/analytics-data-model.md). Done when the
   build list names who implements each event. Cover the whole journey
   (see "Event coverage" below).
6. **Set the parameter rules.** UTM schema and a link register; no
   free-text values. Done when two people given the same ad produce
   the same tag. Any property or site for another country is listed as
   out of scope and passed to the Account Manager; it gets no tags
   ([scope](../SKILL.md)).
7. **Fix the data routes.** Per source: how pulled, lag, owner, join
   key. Apply the [collection playbook](data-collection.md) rules for
   currency and time zone. Done when each KPI names its source.
8. **State the attribution stance.** Which source answers which
   question, with the tolerance from
   [platform vs analytics](../frameworks/platform-vs-analytics.md).
9. **Record consent and privacy handling.** See
   [consent effects](../frameworks/consent-and-privacy.md). Done when
   expected modelled share and retention setting are written down.
10. **List gaps and risks with sizes.** Done when each gap has an
    estimate, even a range.
11. **Write the build list and verify each item.** Done when each task
    has a scripted test case (see "Scripted QA" below).
12. **Submit `for-review`** to the Account Manager for sign-off; body as
    the task gives it ([record](../frameworks/escalation-record.md)).
    Done on sign-off.

## Event coverage
Walk the whole journey stage by stage, then every interaction the
business needs for a decision: discover, list, select, view, basket,
checkout, payment, confirm, post-purchase, account, support, lead,
WhatsApp or call. For each stage list the recommended events first,
then custom ones. A stage with no event is a deliberate gap, written
with its reason. The test is the stage walk, not a count.

| Stage | Event | Parameters | KPI it feeds |
|---|---|---|---|
| list | `view_item_list` | list name, items | click-through |
| select | `select_item` | item id, list | product interest |
| basket | `add_to_cart` | items, value, AED | cart rate |
| lead | `generate_lead` | form id, value | lead cost |

Cross-check names against the GA4 recommended-events list [S232]
`[unverified]`; a custom name is used only when none fits.

## Scripted QA
No step waits for a person judging a result. Each event gets a
runnable check: a headless-browser or tag-debug script loads the page,
performs the action, reads the data layer or network call and asserts
the name, parameters, value, currency (AED) and that it fires once.
Run it with consent denied and with consent granted. A second script
compares the day's event counts with the order list. A debug-log
reference or screenshot is the evidence.

| Event | Trigger | Script check | Expected | Result |
|---|---|---|---|---|
| `purchase` | order page | assert once, AED | 1 call | pass or fail |

Residual risk: scripts miss visual and device oddities. Log it in the
plan's gaps table with its likely size; nobody is asked to judge it.

## Targets

The plan's "Growth targets" show the rows of the tier the client chose,
as the machine's record holds them (`targets_project` made them: you
or the performance lead call it for each tier). Copy the rows
unchanged; re-read the client's results each week with `platform_read`
and judge standing against `low`, never against `high`.

## Decision points
- A figure the client brief marks "Not known:" is no value, never 0
  and never a placeholder: do not compute with it, carry the "Not
  known:" and who is asked into your own document, and say what the
  work does meanwhile.
- **Offline outcome rule.** If more than about 30% of outcomes arrive by
  phone or WhatsApp `[judgment]`, plan call tracking and a click-to-chat
  parameter first; web events alone will mislead.
- **Too many KPIs.** More than 12 KPIs on the map means no one will
  read it. Merge or demote to diagnostics.
- **No history.** Set a learning period of 4 to 6 weeks, mark targets
  provisional, re-baseline after it and take the full baseline at 13
  weeks.
- **Low volume.** If the outcome event fires fewer than about 30 times a
  month `[judgment]`, use a higher-volume proxy as the optimisation
  signal and keep the true outcome as the reporting KPI.

## Quality gate
Each build item has a script row; none rests on a person's look.
[Pre-handoff](../checklists/pre-handoff.md) passes. The plan
is read back by a blind model reader (`packages/reader-panel`), which
must rebuild the event list from the plan alone.

## Output
`measurement-plan`, using the [template](../templates/measurement-plan.md).

## Failure modes
- Plan describes ideal tracking nobody builds. Detect: build list has no
  owners or dates.
- Conversions counted twice (page view and thank-you event). Detect in
  the [tracking audit](tracking-audit.md).
- KPI defined differently by each channel. Detect: two "lead" numbers.

## Effort
Half a day for a small client; a full day with several systems.

## Lead source fields for portals, referrals and walk-ins
Where leads reach sales by many doors, the plan carries a field spec
(table in
[data cleaning](../frameworks/data-cleaning-decisions.md)): lead ID,
phone hash, first-touch source locked once, referral picklist, offer
and WhatsApp codes, call-tracking number, stage dates. Done when the
CRM owner confirms each field exists and the source cannot be edited
after the first save. Report unique leads, not rows.

## Small-budget tracking kit
For a client spending under about AED 20,000 a month, keep tracking
to what one scripted check each week can cover:
1. **Anchor:** the shop's order list (or the CRM). Platform and
   analytics numbers are read against it, never the other way.
2. **Tags:** one purchase event with value and currency, the
   platform pixel with the same event, UTMs by the shared rule.
3. **Five-metric weekly report,** all from shop orders: spend (AED),
   orders, revenue (AED, ex VAT), cost per order, break-even cost per
   order. Break-even = average order value x contribution margin.
4. **Count rule:** under 30 orders in the window, show the exact
   range ([signal vs noise](../frameworks/signal-vs-noise.md)) and
   call no winner.
Done when the owner reads the five lines in two minutes.

## Key events, re-read 2026-12-14 [S14136]
The Analytics Help page says any collected event can become a key event
once marked; reports show a Key events column and the metrics Key events
and Session key event rate; a Google Ads conversion can be created from
a key event so Ads and Analytics report the same counts and the
conversion can be used for bidding and audiences; and Ads conversions
appear in the Advertising section, not in standard reports [S14136].
So the plan lists, per key event, whether it is also an Ads conversion
and which system is the source of truth for bidding.

## Methods
1. **Decision to metric chain.** Start from the decision the client
   makes, then the KPI, then the event that records it, then the owner
   of the source; a KPI with no decision is cut.
2. **One primary outcome, few supporting.** One outcome the budget is
   judged on; at most five supporting metrics.
3. **Key events kept few.** Mark only events that stand for outcomes
   (booking confirmed, lead qualified); clicks stay as events.
4. **Offline outcomes included.** Phone, WhatsApp and walk-in leads get
   a lead source field and a CRM stage sent back where consent allows.
5. **Target setting with a range.** Targets from history plus the
   calendar; a range, with the date it is reviewed.
6. **Scripted QA.** Each event has a test case: trigger, expected
   record, where it lands; the plan is not final until all pass.

## Decision rules
1. No KPI without a decision, owner and source.
2. The attribution model, lookback and consent mode are written in the
   plan and dated.
3. Platform conversions and the source of truth are named separately.
4. A change to the plan is versioned with the reason.
5. Small budgets get the small-budget kit, not the full taxonomy.

## Traps
- Marking every click a key event.
- Two conversion actions counting the same sale in Ads.
- A target set above the ceiling from opportunity sizing.
- No offline path for a phone-led business.
- A plan that lists tools but no decisions.

## Choosing
- Full plan with scripted QA: fits a client with spend over the point
  where errors cost more than the work; the kit fits a small budget.
- Ads conversions imported from key events: fit a client who bids on
  Google; separate Ads tags fit a client who needs different counting,
  which must be written down.
- Offline CRM stage as the primary outcome: fits phone and WhatsApp
  businesses; web events fit pure online sales.
Choose by the decision, the budget and where the sale actually closes.

Sources: [S6], [S14136].
