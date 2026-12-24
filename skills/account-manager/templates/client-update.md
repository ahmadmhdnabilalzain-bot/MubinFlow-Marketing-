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
No meeting is held (4wd). Give the date sent (YYYY-MM-DD), who receives it
(agent ids or named people with roles) and the next update date.

## Decisions made
One bullet per decision, each naming: what; who decided (name and role);
file and version; date (YYYY-MM-DD). The written trail; copy what was agreed.

## Progress against the plan
Each `roadmap-90d` milestone: status (done | on track | at risk | late) from
`status-report` and its date (YYYY-MM-DD); then the three deliverables due next
week, each with a date (YYYY-MM-DD).

## Results this week
Only when a report is due: the content package gets one a period, 48 hours
after it ends, against the period before the start; ads management gets the
written monthly report and the dashboard (4wz). Otherwise leave this out.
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

## Variant: integrated weekly status, several workstreams

One page for a programme with several workstreams. Send on the
weekly slot; the headline names the programme state and the one
decision needed. One line per workstream:

    | Stream | Owner | RAG | This week | Next | Decision needed |
    |---|---|---|---|---|---|
    | Social | name | green | one line | date | none |
    | Paid | name | amber | one line | date | question, by date |
    | Film | name | red | permit unmet | date | by date |

Rules: RAG is green (on plan), amber (a date or gate at risk with a
recovery plan), red (a date or gate will be missed, or an approval is
unmet). A stream with no news says so. Each line names the approver
for that stream. Below the table: money position (spent, committed,
open), approvals due this week, risks. Never claim that anything is
compliant or approved unless the approver's reference is on file.

## Variant: correction notice

Use when a figure or statement we sent was wrong ("our report was wrong").
Send the same day we know, as its own message, before anything else.

1. What was wrong: one sentence, plain, with the document and date.
2. The corrected figure, with its source and the date it was read.
3. What changed for the client: any decision, spend or date that used the
   wrong figure, and what we do about it.
4. What we check from now: a named check, its owner and its start date.
No blame, no credit, no discount; the remedy is the correction and the check.

Worked case (invented): "Correction: the 2027-02-04 report gave 412 leads
for January. The correct figure is 321 (source: the client's CRM export of
2027-02-04, 14:10); a duplicate form feed counted 91 twice. For you: the
stock plan built on 412 should use 321; we have re-run the cost per lead,
now AED 38, not AED 29. From 2027-02-05 an automated duplicate check runs
before every report; owner: marketing-analyst."
