# Task log (`task-log`)

- Client: Daleel Home Care (fictional)
- Version: v2, 2027-01-18
- Rows to: 2027-01-18
- Author: `project-manager`
- Status: draft
- Built from: `project-plan` v1

Rows from the second week of phase 1. Times are Gulf Standard Time; a
dash in the reason means a normal forward move. Task ids are those of the
[Daleel plan](daleel-project-plan.md).

## Rows

| n | task_id | artifact_id | owner | from | to |
|---|---------|-------------|-------|------|----|
| 1 | T01 | none | account-manager | queued | in progress |
| 2 | T01 | none | account-manager | in progress | delivered |
| 3 | T02 | none | client | queued | in progress |
| 4 | T02 | none | client | in progress | blocked |
| 5 | T02 | none | client | blocked | delivered |
| 6 | T03 | measurement-plan | marketing-analyst | queued | in progress |
| 7 | T03 | measurement-plan | marketing-analyst | in progress | in review |
| 8 | T04 | measurement-plan | account-manager | in review | signed off |
| 9 | T08 | budget-allocation | performance-lead | queued | in progress |
| 10 | T08 | budget-allocation | performance-lead | in progress | in review |
| 11 | T08 | budget-allocation | performance-lead | in review | in progress |
| 12 | T14 | landing-page-spec | cro-specialist | queued | in progress |
| 13 | T14 | landing-page-spec | cro-specialist | in progress | in review |

| n | timestamp | reason |
|---|-----------|--------|
| 1 | 2027-01-11 09:00 | - |
| 2 | 2027-01-11 11:30 | - |
| 3 | 2027-01-11 11:35 | - |
| 4 | 2027-01-13 16:00 | price list; Mariam, dispatcher; check 2027-01-14 |
| 5 | 2027-01-14 12:10 | prices received |
| 6 | 2027-01-12 09:10 | - |
| 7 | 2027-01-14 15:45 | - |
| 8 | 2027-01-15 10:20 | - |
| 9 | 2027-01-14 12:30 | - |
| 10 | 2027-01-15 17:00 | - |
| 11 | 2027-01-18 09:40 | daily caps tied to dispatcher capacity |
| 12 | 2027-01-14 12:30 | - |
| 13 | 2027-01-18 14:15 | - |

- Row 4: T02 blocked on 2027-01-13: the price list from Mariam, next
  check 2027-01-14; unblocked the next day.
- Row 11: T08 went backward on 2027-01-18: the sign-off by
  `managing-director` asked for daily caps tied to the dispatcher's
  capacity; one rework.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| gap: T07 has no row; starts 2027-01-19 | `project-manager` | 2027-01-19 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Read rework and cycle time for week 2 | 2027-01-19 |
| `marketing-analyst` | Take the rows into delivery metrics | 2027-01-22 |
