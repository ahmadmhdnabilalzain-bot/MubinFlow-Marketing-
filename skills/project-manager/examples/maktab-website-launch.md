# Website hand-over: release zip, guide and client approval (`website-launch`)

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
- Released by: code releases the zip and guide on Layla's approval (owner
  of Maktab Interiors); Maktab puts it live on its own host

## Signed versions

- Build: `website-build` v1
- QA: `qa-report` v1

## Checklist

| Check | What is confirmed | Ready |
|-------|-------------------|-------|
| domain | Guide covers DNS and certificate, www and non-www | yes |
| redirects | Eleven old addresses mapped to the new pages | yes |
| tracking | Page view and enquiry events fire on staging | no |
| backups | Guide says how Maktab keeps a copy of the old site | yes |
| rollback | Guide gives Maktab the steps back, about 30 minutes | yes |

## Client approval line

- "I approve website-build v1 and qa-report v1 going live on 2027-03-22
  at 08:00."

## Post-launch watch

| When | What is checked | Owner |
|------|-----------------|-------|
| First hour | Pages load, form sends, certificate valid | client |
| 2027-03-22 18:00 | Tracking events reach the reports | client |
| 2027-03-24 08:00 | Old addresses redirect, no new errors | client |

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Confirm tracking events on the live site | `marketing-analyst` | 2027-03-19 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Ask the client to approve the launch | 2027-03-18 |
