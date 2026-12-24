# Template: social-report

Produced by you weekly as the internal read; the client signs nothing: the
marketing analyst and Arabic editor review it and the account manager signs
off. It
goes to the Account Manager. The client gets one content report a
period, 48 hours after it ends. Metric names
and formulas come from the shared measurement pack; restate none.
Build it with the [weekly report playbook](../playbooks/weekly-report.md).
The Marketing Analyst reads Numbers and Conversion path.

```
# Social report (`social-report`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Built from (only sources used): `publishing-log` v<n>,
  `engagement-log` v<n> (ads service orders only), `content-calendar` v<n>

## Verdict

- Week: Monday date to Sunday date (YYYY-MM-DD), Gulf Standard Time.
- One line: on track, ahead or behind the month goal, with the number.

## What happened

- Posts published against planned, with each miss and its cause.
- Top three and bottom three posts by the metric of their job, each
  with one sentence of reason.
- Community (ads service orders only): volume, share answered inside
  window, escalations.

## Numbers

| platform | metric | this week | last week | 4-week median |
|---|---|---|---|---|

Four to six metrics per platform, as agreed in the measurement plan.
Mark sample-size warnings (fewer than 10 posts) in the notes.

## Conversion path

| step | count | method |
|---|---|---|

Steps: link taps, profile visits, DMs started, bookings or sales
attributed; method names the attribution rule used.

## Findings

| observation | likely cause | confidence | evidence |
|---|---|---|---|

Two to four rows. Confidence from: high, medium, low. A row that
judges an angle or a series starts its observation with the angle id
and ends with the verdict (won, lost, unclear) and the sample.

## Changes for next week

| change | owner | date | signal that will judge it |
|---|---|---|---|

Owner: agent id or named person with role. Include experiments with
their decision date, and a boost candidate as a row with the boost
brief's date.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: risks to cadence, assets or approvals; decisions needed from the
client, with dates.

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows: Account Manager (read it; prepare any client version),
Marketing Analyst (use the numbers in the monthly report; carry angle
verdicts to the `learning-log`).
```
