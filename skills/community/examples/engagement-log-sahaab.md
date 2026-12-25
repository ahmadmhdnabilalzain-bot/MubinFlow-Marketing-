# Engagement log (`engagement-log`)

> Part of the ads management service (LEDGER 4uo), not content creation.

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2027-05-09
- Author: `social-media-manager`
- Status: draft
- Sign-off: `account-manager`, not yet given
- Built from: `community-rules` v1

## Items handled

| log id | received | platform | type | handler |
|---|---|---|---|---|
| sah-2705-001 | 2027-05-03 10:05 | instagram | praise | machine |
| sah-2705-002 | 2027-05-03 11:40 | instagram | hours or location | machine |
| sah-2705-003 | 2027-05-03 12:15 | instagram | hours or location | machine |
| sah-2705-004 | 2027-05-03 14:20 | instagram | booking request | me |
| sah-2705-005 | 2027-05-04 09:30 | instagram | booking request | me |
| sah-2705-006 | 2027-05-04 13:10 | instagram | price question | me |
| sah-2705-007 | 2027-05-04 16:45 | instagram | medical question | client |
| sah-2705-008 | 2027-05-05 11:00 | instagram | before and after | me |
| sah-2705-009 | 2027-05-05 19:20 | instagram | complaint | me |
| sah-2705-010 | 2027-05-06 10:10 | instagram | patient's results | client |
| sah-2705-011 | 2027-05-06 20:05 | instagram | allergic reaction | client |
| sah-2705-012 | 2027-05-07 12:30 | instagram | troll | me |
| sah-2705-013 | 2027-05-07 15:00 | instagram | competitor advert | me |
| sah-2705-014 | 2027-05-08 09:15 | gbp | praise | me |
| sah-2705-015 | 2027-05-08 18:40 | instagram | booking request | me |
| sah-2705-016 | 2027-05-09 10:25 | instagram | hours or location | machine |
| sah-2705-017 | 2027-05-09 11:50 | instagram | praise | machine |
| sah-2705-018 | 2027-05-09 14:10 | instagram | price question | me |

## Actions and responses

| log id | action | first response (minutes) | window (minutes) |
|---|---|---|---|
| sah-2705-001 | replied | 8 | 15 |
| sah-2705-002 | replied | 3 | 15 |
| sah-2705-003 | replied | 2 | 15 |
| sah-2705-004 | replied | 12 | 15 |
| sah-2705-005 | replied | 9 | 15 |
| sah-2705-006 | replied | 11 | 15 |
| sah-2705-007 | replied, escalated | 13 | 15 |
| sah-2705-008 | replied | 14 | 15 |
| sah-2705-009 | replied, escalated | 10 | 15 |
| sah-2705-010 | escalated | 13 | 15 |
| sah-2705-011 | escalated | 6 | 15 |
| sah-2705-012 | hidden (rule 2) | 70 | 240 |
| sah-2705-013 | hidden (rule 4) | 150 | 240 |
| sah-2705-014 | replied | 12 | 15 |
| sah-2705-015 | replied | 22 | 15 |
| sah-2705-016 | replied | 5 | 15 |
| sah-2705-017 | replied | 9 | 15 |
| sah-2705-018 | replied | 10 | 15 |

## Escalations

| log id | to | route | time | outcome |
|---|---|---|---|---|
| sah-2705-007 | Dr Reem | app message | 16:52 | she wrote to them 19:10 |
| sah-2705-009 | Faisal | app alert | 19:41 | call 09:30, visit rebooked |
| sah-2705-010 | Faisal | message | 10:40 | policy line sent |
| sah-2705-011 | Dr Reem | app alert | 20:11 | she called 20:20 |

## Weekly summary

- Total items: 18. Counts per type: praise 3; hours or location 3; booking
  request 3; price question 2; medical question 1; before and after 1;
  complaint 1; patient's results 1; allergic reaction 1; troll 1; competitor
  advert 1.
- Counts per handler: me 10; machine 5; client 3.
- Share inside window: 17 of 18 (94%).
- First response, items with a window of 4 hours or less: median 10.5 minutes,
  90th percentile 70. Complaints: median 10 minutes.
- Escalations: 4; levels 2 and 3: one at 3; average time to resolution 5.7
  hours.
- Moderation: 2 actions (2 hidden).
- Reading: booking requests answered inside the window 2 of 3; the miss was
  Saturday 18:40, at 22 minutes; the allergy report reached Dr
  Reem in six minutes.

A sample under 30 items is indicative: counts matter, not percentages.

## Open items

| Item | Owner | Due |
|---|---|---|
| FAQ line: before and after | `social-media-manager` | 2027-05-12 |
| Why Saturday 18:40 ran late | `social-media-manager` | 2027-05-12 |
| Allergy public line approved | Faisal | 2027-05-14 |
| Calendar: two FAQ lines, pinned hours | `social-media-manager` | 2027-05-14 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `account-manager` | Review four escalations | 2027-05-12 |
| `marketing-analyst` | Read the weekly summary | 2027-05-14 |
