# Template: roadmap-90d

Built by the [roadmap playbook](../playbooks/roadmap-90d.md). The whole
structure sits in the block below. Each section is a `##` heading; under
it, one line per field says what a senior fills in. The Project Manager
builds the `project-plan` from the milestone rows, so each milestone is a
row with its owner, date, dependency and test of done.

```
# 90-day roadmap (`roadmap-90d`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `marketing-strategist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>
- Sign-off: `account-manager`, YYYY-MM-DD

## Quarter
- Start date and end date (YYYY-MM-DD) and the monthly budget in AED.
- Exactly three outcomes for the quarter, each with a number and a date.

## Phase 1: foundations
- Days 1 to 30. Outcome in one line and the exit gate's pass conditions.
- Milestones table: Id | State that is true | Owner | Date | Depends on |
  Test of done.

## Phase 2: launch
- Days 31 to 60. Outcome, the entry gate and the exit gate.
- Milestones table, as above.
- First tests table: Test | Hypothesis | Metric | Sample | Stop date.
  Every test has all five; a sample is a number of units.

## Phase 3: optimise
- Days 61 to 90. Outcome; scale and stop rules with numbers.
- Milestones table, as above, ending with the day-90 review.

## Calendar overlay
- Holidays and events across the 90 days, each marked estimate or
  confirmed with its source; capacity peaks; approval lead times in days.

## Critical path
- The chain of milestone ids that sets the end date and the days each
  slips if its blocker slips.

## Review rhythm
- Weekly check day, fortnightly client update, day-45 and day-90 review
  dates with the decision rule for each.

## Open items
| Item | Owner | Due |
Top five risks with response and the 15% buffer; what is deliberately not
done this quarter; client decisions, approvals, materials and access;
dependencies not yet met. One row each, each with a date.

## Hand-off
| To | What they do next | By |
`project-manager`: build the `project-plan` from the milestones.
`account-manager`: run the client update and review dates.
```
