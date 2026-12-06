# Task log (`task-log`)

- Client: Daleel Home Care (fictional)
- Version: v2, 2027-01-18, rows to 2027-01-18
- Author: `project-manager`
- Status: draft
- Built from: `project-plan` v1.0

Rows from the second week of phase 1. Times are Gulf Standard Time; a
blank reason means a normal forward move. Task ids are those of the
[Daleel plan](daleel-project-plan.md). Agent ids: am Account Manager,
ana Marketing Analyst, pl Performance Lead, cro CRO Specialist, cli the
client.

## Rows

|task_id|artifact_id|owner|from|to|timestamp|reason|
|-|-|-|-|-|-|-|
|T01|none|am|queued|in progress|2027-01-11 09:00||
|T01|none|am|in progress|delivered|2027-01-11 11:30||
|T02|none|cli|queued|in progress|2027-01-11 11:35||
|T02|none|cli|in progress|blocked|2027-01-13 16:00|price list|
|T02|none|cli|blocked|delivered|2027-01-14 12:10|prices in|
|T03|measurement-plan|ana|queued|in progress|2027-01-12 09:10||
|T03|measurement-plan|ana|in progress|in review|2027-01-14 15:45||
|T04|measurement-plan|am|in review|signed off|2027-01-15 10:20||
|T08|budget-allocation|pl|queued|in progress|2027-01-14 12:30||
|T08|budget-allocation|pl|in progress|in review|2027-01-15 17:00||
|T08|budget-allocation|pl|in review|in progress|2027-01-18 09:40|caps|
|T14|landing-page-spec|cro|queued|in progress|2027-01-14 12:30||
|T14|landing-page-spec|cro|in progress|in review|2027-01-18 14:15||

- T02 blocked on 2027-01-13: price list from Mariam, blocker the client,
  next check 2027-01-14; unblocked the next day.
- T08 went backward on 2027-01-18: the Managing Director's sign-off
  asked for daily caps tied to the dispatcher's capacity; one rework.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| gap: T07 has no row yet; starts 2027-01-19 | `project-manager` | 2027-01-19 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Read rework and cycle time for week 2 | 2027-01-19 |
| `marketing-analyst` | Take the rows into the delivery metrics | 2027-01-22 |
