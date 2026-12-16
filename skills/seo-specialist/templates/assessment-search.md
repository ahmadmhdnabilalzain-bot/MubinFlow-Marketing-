# Template: assessment-search

Artifact `assessment-search`: what the search visibility specialist saw of a new
client from outside, before any access. Produced by `seo-specialist`, signed by
the `performance-lead`. Run it through [the assessment
playbook](../playbooks/assess-from-outside.md); a finished one is
[here](../examples/tharwa-assessment-search.md). The whole structure is in the
block below; the notes outside it are for the author.

```
# Search assessment (`assessment-search`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `client-brief` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Looked at
One line per thing looked at, in the form
`- what; where; how; when`, wrapped lines indented two spaces.
Things to list: robots file, sitemap, home, one page per money type, one results
page per head term and language, a `site:` search.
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
Finding: one plain sentence about indexing marks, titles, headings, language and
direction, structure, what ranks on the results page, load times as measured.
Evidence names the fact and "row n" of Looked. Grade: observed (rests
on a row of Looked), inferred (a reading of facts, reasoning in
Evidence) or assumed. Weight: high, medium or low. Every finding
graded observed rests on a row.

## Strands
Five lines, one per strand of the search service, in the form
`- SEO: Checked: what was looked at from outside. Showed: what it
showed. Findings: F1, F2. Report line: the line the ranking report will
carry for it.`
Strands: SEO (ranking in results), GEO (being cited by generative
assistants), AEO (being the direct answer: snippets, people-also-ask,
voice), AIO (being in a search engine's own generated answer) and SXO
(the page a searcher lands on: intent, speed, phone, next step). A
strand with nothing seen says so in Showed and names a "Not assessed"
line. Findings may be none for a strand. The report line promises no
rank, citation or inclusion.

## Opportunities
In the form `- O1: action. Because: F1. Effect: in words. Effort: small.
Needs: what it waits on. Can start: now.`
Action: a visible change to titles, pages, structure or markup that the client
or the web-developer can make.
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
- Pass this to the `performance-lead` once the [pre-handoff
  checklist](../checklists/pre-handoff.md) has been run.
