# Template: client-update

Weekly update, produced by the Account Manager. It has no sign-off step. It is
shown to the client in the app's inbox, which is its release (no person's
gesture, at every level). Send it on the weekly slot; one page, 400 words or
fewer. Process: [Weekly update](../playbooks/weekly-meeting.md).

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
know. A senior reads this alone and knows if the week is on track. For a
phone, add the first line in both languages: [bilingual memo](
../frameworks/bilingual-memo.md), "First line for a phone".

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

## Variant: integrated weekly status, several markets

One page for a programme run in more than one market. Send on the
weekly slot; the headline names the programme state and the one
decision needed. One line per market:

    | Market | Owner | RAG | This week | Next | Decision needed |
    |---|---|---|---|---|---|
    | UAE | name | green | one line | date | none |
    | Bahrain | name | amber | one line | date | question, by date |
    | Saudi Arabia | name | red | gate unmet: licences | date | by date |

Rules: RAG is green (on plan), amber (a date or gate at risk with a
recovery plan), red (a date or gate will be missed, or an approval is
unmet). A market with no news says so. Each line names the approver
for that market. Below the table: money position (spent, committed,
open), approvals due this week, risks. Never claim that anything is
compliant or approved unless the approver's reference is on file.
