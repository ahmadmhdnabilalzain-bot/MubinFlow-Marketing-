# Template: client-update

Weekly update and meeting notes, produced by the Account Manager. It has no
sign-off step. It goes to the client, so it is prepared for release: a person
releases it, or the standing release `routine-client-updates` covers it at level
2. Send within one working day of the meeting; one page, 400 words or fewer.
Process: [Weekly client meeting](../playbooks/weekly-meeting.md).

```
# Weekly client update and meeting notes (`client-update`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | released | superseded
- Built from: `status-report` v<n>, `performance-report` v<n>,
  `client-update` v<n-1>
- Release: who, YYYY-MM-DD, level <n>, standing release name when one
  covers it

## Headline
One sentence: position against the goal and the one thing the client must
know. A senior reads this alone and knows if the week is on track.

## Meeting
Date (YYYY-MM-DD) and length in minutes; attendees as agent ids or named
people with roles; next meeting date (YYYY-MM-DD) and time (HH:MM).

## Decisions made
One bullet per decision, each naming: what; who decided (name and role);
file and version; date (YYYY-MM-DD). The written trail; copy what was agreed.

## Progress against the plan
Each `roadmap-90d` milestone: status (done | on track | at risk | late) from
`status-report` and its date (YYYY-MM-DD); then the three deliverables due next
week, each with a date (YYYY-MM-DD).

## Results this week
Three to five numbers, each naming: value (one number with its unit); target;
window (YYYY-MM-DD to YYYY-MM-DD); one-line meaning. State data lags.

## Open items
| Item | Owner | Due |
|---|---|---|
One row per decision needed from the client (a yes/no question with the cost
of delay in days or AED; at most three), per risk (with mitigation) and per
action. Owner is an agent id, `client` or a named person with role. Due is a
date (YYYY-MM-DD) or a dash; put an hour in the item's text.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Update client-owned dates and plan changes | date |
| `marketing-strategist` | Note client reactions that touch strategy | date |
```

Rules (outside the block):

- Lead with the headline and the decisions needed; never begin with a list of
  work done.
- Numbers always carry the target and the window.
- Use the client's language; add an Arabic summary of the headline and decisions
  when the key reader prefers Arabic.
- No internal debate and no blame; link to the project tool.
