# Playbook: set up the project

Trigger: contract and scope confirmed (see
[contract check](contract-scope-handoff.md)). Inputs: client brief,
access status. Output: Parts C, E and F of the `onboarding-pack`.

## Steps

1. Create the client workspace and folder tree with the naming rule
   below. Done when every folder exists and is shared with the right
   people at the right level.
2. Record the client in the agency system: legal entity, contacts,
   approver, languages, service lines, start date, review dates. Done
   when the account manager can open one record.
3. Request dashboards from the marketing-analyst: one overview, one
   per paid channel, one for the funnel from lead to sale if data
   exists. Give each an owner and a date. Done when requests list the metric
   definitions from the brief.
4. Create the communication set-up: one shared channel or group with
   response-time rules, an escalation route, a weekly update slot.
   Done when the client has the rules in writing.
5. Prepare the timeline hand-off to the project manager: milestones,
   client dependencies (access, approvals, assets), fixed dates
   (permits, campaigns, Ramadan, Eid, peak season), review points.
   Done when each dependency has an owner and a date.
6. Confirm resource needs with the project manager for the
   operations-manager: languages, design hours, video, developer time.
   Done when needs are written as hours per week by role.
7. Set the approval workflow: who approves what, in how many working
   days, what happens at silence (escalation, not auto-approval).
   Done when the client agreed in writing.
8. Schedule the first four reviews: day 14, 30, 60, 90. Done when the
   invitations are sent.

## Folder tree and naming

```
<client-slug>/
  00-contract-and-scope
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
permissions: the client gets edit on `03-brand-assets` and
`08-approvals` only; the rest is view or none [judgment].

## Decision points

- Client has no shared drive: create one under the agency account and
  record that it holds only deliverables, not client accounts.
- Client demands their own tool: use it only if it keeps an audit
  trail and does not require sharing a login.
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
