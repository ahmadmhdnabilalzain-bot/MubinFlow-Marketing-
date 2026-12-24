# Template: website-launch

Artifact id `website-launch`. Producer: Project Manager. Sign-off:
Operations Manager. The client approves it, then code releases the zip
and the set-up guide. We never host: the client puts the site live on
their own host, and we answer questions in the chat. Needs `website-build` and
`qa-report` signed off first. Times are UAE time (GST, UTC+4).

Artifact name: Website hand-over: release zip, guide and client approval.

```
# Website launch pack: release zip, guide and client approval (`website-launch`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Author: `project-manager`
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `website-build` v<n>, `qa-report` v<n>
- Sign-off: `operations-manager`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>

## Go-live
- When: YYYY-MM-DD HH:MM (UAE time)
- What goes live: the pages, forms and features, in a few lines
- Released by: code releases the zip and guide on the client's approval
  (name the approval); the client puts it live

## Signed versions
- Build: `website-build` v<n>
- QA: `qa-report` v<n>

## Checklist
The client checks these; we have no host access.
| Check | What is confirmed | Ready |
|-------|-------------------|-------|
| domain | DNS, certificate, www and non-www | yes or no |
| redirects | Old addresses and where each goes | yes or no |
| tracking | Tags and events fire on the live site | yes or no |
| backups | Copy of the old site taken, where it is kept | yes or no |
| rollback | Return point, who decides, how long it takes | yes or no |

## Client approval line
- The sentence the client approves, quoted, with version and time

## Post-launch watch
| When | What is checked | Owner |
|------|-----------------|-------|
| First hour | What is checked | the client's person |
- Rows are the client's own checks (we keep no watch); at least three

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row per open item; Owner is an agent id or a named person with
  a role; Due is YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | tell the client the zip is ready | YYYY-MM-DD |
| `web-developer` | put the rollback steps in the guide | YYYY-MM-DD |
| `seo-specialist` | put indexing checks in the guide | YYYY-MM-DD |
| `marketing-analyst` | list tracking checks for them | YYYY-MM-DD |
| `performance-lead` | note the launch for any ads order | YYYY-MM-DD |
```
