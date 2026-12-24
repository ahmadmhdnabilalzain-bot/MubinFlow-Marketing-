# Playbook: set up the project

Trigger: the client has accepted the terms and the scope is checked
(see [terms and scope check](contract-scope-handoff.md)). Inputs:
client brief, access status. Output: Parts C, E and F of the
`onboarding-pack`. The workspace is the agency's own record: the
product has no shared folders, and the client's files arrive through
the intake screen.

## Steps

1. Create the client workspace and folder tree with the naming rule
   below, for the agents only. Put the intake attachments in
   `03-brand-assets`. Done when every folder exists and each agent
   that needs it can open it.
2. Record the client in the agency system: legal entity, contacts,
   approver, languages, service lines, start date, decision-point
   dates. Done when the account manager can open one record.
3. Request dashboards from the marketing-analyst: one overview, one
   per paid channel, one for the funnel from lead to sale if data
   exists. Give each an owner and a date. Done when requests list the metric
   definitions from the brief.
4. Set the communication rules: the client's inbox in the product is
   the channel; write the response times, the escalation route and
   the report dates (content package: once a period, 48 hours after it
   ends; ads management: a written monthly report and a live dashboard). Done
   when the client can read the rules on the
   set-up screen.
5. Prepare the timeline hand-off to the project manager: milestones,
   client dependencies (access, approvals, assets), fixed dates
   (permits, campaigns, Ramadan, Eid, peak season), review points.
   Done when each dependency has an owner and a date.
5a. **Fit the plan into a fixed window.** When the client names a
   window, a part-time approver or a closure:
   a. Capacity ratio = hours the client can give / hours the plan
      assumes.
   b. Scale every client-dependent step by 1 / ratio (all of them,
      not some).
   c. Add closure days (holiday and others) as calendar days.
   d. State the critical path and the client bottleneck in the header
      of the plan.
   e. If the result is longer than the window requested, write both
      ("window asked: N days; arithmetic: M days") and hand the
      conflict to the project manager and the account manager. Never
      squeeze to fit.
   f. Every chaser has an escalation: a chaser at day N copies the
      account manager and says what stops.
   Done when the header shows the ratio, the scaled steps, the closure
   days, the critical path and both day counts.
6. Confirm resource needs with the project manager for the
   operations-manager: languages, design hours, video, developer time.
   Done when needs are written as hours per week by role.
7. Set the approval workflow: who approves what, in how many working
   days, what happens at silence (a content piece is approved after 48 hours,
   4ry, never for a regulated client; anything else escalates, never
   auto-approved).
   Done when the client has confirmed it on the set-up screen.
8. Date the first four decision points: day 14, 30, 60, 90. Done when
   the dates are in Part E and the client's inbox shows them.

9. Run the content inventory from what the client gave: decks, brochures,
   event photos, recorded talks, old ads, price sheets, reviews. Log each in
   `03-brand-assets` or `04-research` with stage, language and rights. Done
   when the strategist has the list and each item has a reuse decision (see
   the strategist's inventory and authorship framework).
   the strategist's inventory and authorship framework).

## Worked case: Wadi Print Works

Invented. Window asked: 12 days. The plan assumes 10 client hours a
week; the approver has 4. Ratio 4 / 10 = 0.4, so the 5 client-
dependent days scale by 2.5 to 12.5 days; the 4 agency-only days stay.
A 2-day closure adds 2 calendar days. Arithmetic: 4 + 12.5 + 2 =
18.5, call it 19 days against 12 asked. Header: "window asked: 12
days; arithmetic: 19 days. Critical path: approver feedback. Client
bottleneck: approver hours." Both go to the project manager and the
account manager; the plan is not squeezed. Access request unanswered:
one reminder every 24 hours; on day 7 it goes to the account manager.

## Folder tree and naming

```
<client-slug>/
  00-terms-and-scope
  01-brief-and-baseline
  02-access (no credentials, ever)
  03-brand-assets
  04-research
  05-strategy
  06-production
  07-reports
  08-approvals
```

Names: lowercase kebab-case, date first for dated files
(`2026-12-06-baseline-export.csv`), version suffix `-v1`. Folder
permissions: the agents' own; the client sees approvals and results
on the plan, batch and campaign screens, not in folders.

## Decision points

- The client asks for a shared drive or their own tool: not in the
  product; say so through the account manager and offer the screens.
- Start date earlier than access allows: tell the project manager
  now; shift start rather than starting blind.

## Quality gate

A new team member could find any file in a minute; no credential or
customer list sits in the tree; every dependency has an owner.

## Failure modes

- Folder sprawl by service line. Keep one tree per client.
- A timeline that ignores the client's own approval time.
- Dashboards requested before KPI definitions are agreed.

Effort: 2 to 3 hours.

## Choosing

- Single service: a short record of Parts C, E and F.
- Package: full set; the workspace is ours, the client's files stay on
  the intake screen.
- Late approver change: update Part F and tell the account manager.
