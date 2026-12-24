# Template: service-update

Artifact id `service-update`. Producer: Project Manager. The client signs
nothing: the quality reviewer and Arabic editor review it and the account
manager signs off. Shown to
the client by the account manager, weekly and at each milestone. Counts only:
never a cost, model or price.

```
# Service update (`service-update`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Author: `project-manager`
- Status: draft | in review | signed off | released
- Built from: `service-plan` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: who, YYYY-MM-DD, level <n>, standing release name when one

- Route: logo, website or profile
- Week: YYYY-Www
- Stage: where the service stands, in a few words

## Headline
- One or two sentences a client reads first

## Done
- Step and date (YYYY-MM-DD); at least one

## Next
- Step and date (YYYY-MM-DD); at least one

## Needed from you
- Item and due date; empty only when nothing is needed

## Approvals waiting
- Document and who approves

## Rounds
- Used and left, which together make the rounds included (website or
  logo 2, social piece 1)

## New orders
- How many are open, a whole number
## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row per open item; Owner is `agency` or a named client person; Due is
  YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | What they do next | YYYY-MM-DD |
```
