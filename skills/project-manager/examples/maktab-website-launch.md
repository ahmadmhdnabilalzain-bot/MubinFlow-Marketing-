# Website launch: go-live sign-off and client approval (`website-launch`)

- Client: Maktab Interiors (fictional)
- Version: v1, 2027-03-17
- Author: `project-manager`
- Status: draft
- Built from: `website-build` v1, `qa-report` v1
- Sign-off: `operations-manager`, 2027-03-18

## Go-live

- When: 2027-03-22 08:00 (UAE time)
- What goes live: the five-page site with the enquiry form and the Arabic
  and English pages.
- Released by: code, on Layla's approval (owner of Maktab Interiors)

## Signed versions

- Build: `website-build` v1
- QA: `qa-report` v1

## Checklist

| Check | What is confirmed | Ready |
|-------|-------------------|-------|
| domain | DNS and certificate set for www and non-www | yes |
| redirects | Eleven old addresses mapped to the new pages | yes |
| tracking | Page view and enquiry events fire on staging | no |
| backups | Copy of the old site kept in the agency drive | yes |
| rollback | Old site back on Layla's go-ahead, about 30 minutes | yes |

## Client approval line

- "I approve website-build v1 and qa-report v1 going live on 2027-03-22
  at 08:00."

## Post-launch watch

| When | What is checked | Owner |
|------|-----------------|-------|
| First hour | Pages load, form sends, certificate valid | `web-developer` |
| 2027-03-22 18:00 | Tracking events reach the reports | `marketing-analyst` |
| 2027-03-24 08:00 | Old addresses redirect, no new errors | `seo-specialist` |

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Confirm tracking events on the live site | `marketing-analyst` | 2027-03-19 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Ask the client to approve the launch | 2027-03-18 |
