# Template: assessment-paid

Artifact `assessment-paid`: what the paid media specialist saw of a new client
from outside, before any access. Produced by `ppc-specialist`, signed by the
`performance-lead`. Run it through [the assessment
playbook](../playbooks/assess-from-outside.md); a finished one is
[here](../examples/daleel-assessment-paid.md). The whole structure is in the
block below; the notes outside it are for the author.

```
# Paid media assessment (`assessment-paid`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `client-brief` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Looked at
One line per thing looked at, in the form
`- what; where; how; when`, wrapped lines indented two spaces.
Things to list: the results page for each money query (adverts shown, who bids,
what their pages say), the landing pages the client already uses, the client's
public adverts in the platforms' public libraries.
Where is an address, or "intake". How is `seen` (the site tool),
`read` (a page or a search) or `given` (told at intake). When is the
date and time of the look.

## Coverage

One row for each kind of page the site has (home, service, about,
contact, guide, legal, other): how many were read of how many exist,
the host's own numbers from `site_survey`. A service line that reads
fewer than all is returned.

- <kind>: read <N> of <M>

## Findings
At least three lines, in the form
`- F1 (grade, weight): finding. Evidence: the fact, and the row`.
Finding: one plain sentence about who advertises on the client's terms, the
match between advert and landing page, forms and phone links on the landing
page.
Evidence names the fact and "row n" of Looked. Grade: observed (rests
on a row of Looked), inferred (a reading of facts, reasoning in
Evidence) or assumed. Weight: high, medium or low. Every finding
graded observed rests on a row.

## Opportunities
In the form `- O1: action. Because: F1. Effect: in words. Effort: small.
Needs: what it waits on. Can start: now.`
Action: a campaign, a fix to a landing page link or a negative list the client
would see in the first weeks.
Because lists finding ids. Effect is in words, no result guaranteed.
Effort is small, medium or large. Needs is the access, connection or
answer it waits on. Can start is now, after-connection or needs-client.

## Not assessed
In the form `- what. Why: reason. Would let it be: what.`
What you could not judge. Never leave this empty.

## Do not
In the form `- advice against. Why: reason.`
What you advise against, and why. May be empty: write "None".

## Top three
- Up to three opportunity ids, in order, the ones the client would feel
  first.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, client decisions and dependencies, one per row; owner an agent id
or a named person and role; due a date or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `account-manager`: reads the findings and opportunities into
the `agency-recommendation`; by a date.
One row for `marketing-strategist`: reads it into the win plan; by a date.
```

## Notes for the author

- No result is guaranteed anywhere in the document.
- A lab figure is written as "measured once, in a lab".
- Pass this to the `performance-lead` once the [sign-off
  checklist](../checklists/sign-off.md) has been run.

## Traps

- **Findings without a row.** A finding graded "observed" with no row
  of Looked is a guess; downgrade it or add the row.
- **Auction view is one look.** A results page seen once, in one
  place, is a sample; write "seen once" and the date, never a share.
- **A rival's advert library is not their spend.** The public
  libraries show adverts running, not budget or results.
- **A lab figure as a result.** Page speed or a tool score is
  "measured once, in a lab", not what visitors experience.
- **Opportunities that need access.** Mark `Can start: after-
  connection`; never write the effect as if the account had been read.
- **Empty Not assessed.** An assessment from outside always has
  things it could not see (spend, search terms, tracking).

## Choosing

- **Top three.** Pick by what the client would feel first and by
  what can start now; an opportunity that waits on access ranks
  below one that can start today unless it is large.
- **Do-not section.** Fill it when the client's plan contains an
  action the evidence argues against (for example, broad match with
  no conversion data); write "None" otherwise.
- **How deep to look.** Money queries first, five to ten of them; a
  longer list adds rows, not insight.
