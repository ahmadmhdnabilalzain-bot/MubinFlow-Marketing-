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
   For drivers use last 90 days of data if it exists, otherwise a
   benchmark tagged `[judgment]`. Done when each target shows its basis.
4. **Map outcomes to events.** For each outcome list where it is first
   recorded. Phone, WhatsApp, walk-in and CRM outcomes need a capture
   route (see decision rule below). Done when no outcome is "tracked
   somehow".
5. **Specify events and parameters.** Names in snake_case, one meaning
   each, value in AED, currency parameter set. Check limits in the
   [data model](../frameworks/analytics-data-model.md). Done when the
   build list names who implements each event.
6. **Set the parameter rules.** UTM schema and a link register; no
   free-text values. Done when two people given the same ad produce
   the same tag.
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
    has a test (debug view, test order, test call).
12. **Submit to the Account Manager** for sign-off. Done on sign-off.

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
- **No history.** Set a four-week learning period, mark targets
  provisional and re-baseline after it.
- **Low volume.** If the outcome event fires fewer than about 30 times a
  month `[judgment]`, use a higher-volume proxy as the optimisation
  signal and keep the true outcome as the reporting KPI.

## Quality gate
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

## Lead source fields for portals, brokers and walk-ins
Where leads reach sales by many doors, the plan carries a field spec
(table in
[data cleaning](../frameworks/data-cleaning-decisions.md)): lead ID,
phone hash, first-touch source locked once, broker picklist, offer
and WhatsApp codes, call-tracking number, stage dates. Done when the
CRM owner confirms each field exists and the source cannot be edited
after the first save. Report unique leads, not rows.

## Small-budget tracking kit
For a client spending under about AED 20,000 a month, keep tracking
to what one person can check weekly:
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
