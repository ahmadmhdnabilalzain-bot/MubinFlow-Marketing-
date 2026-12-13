# Playbook: turn the site audit into a fix list

Trigger: the client's public site has been audited with
[site-audit](../tools.md) and `audit.json` is in the task. Output:
a fix list for the client, in the pack's own artifact where one fits.

Inputs: `audit.json` and `audit.md`; the client brief and goals.

## Steps

1. Filter `audit.json` to findings whose owner is `cro-specialist`. Done when
   the count is written down. Findings of other owners go to their
   owner untouched, with the finding id and URL.
2. Read the evidence first: URL, element, number. Done when each
   finding you keep has one example you opened yourself.
3. Group by cause, not by finding. Done when no cause appears twice.
4. Set priority: now (loses visitors or enquiries today), next (worth
   doing this month), later (tidy). Revenue pages rank first
   [judgment].
5. Set effort: hours, a day, or days, from what the fix touches
   (one setting, one template, many pages) [judgment].
6. Write the list: cause, pages, fix, priority, effort, owner, how it
   is checked. Done when a person can act on a row without a question.

## Decision points

- The audit read 30 pages at most. A larger site is sampled; never
  state a site-wide count from it.
- The audit's level is not a priority; page type and traffic decide.
- A measure is one lab reading. Say "measured once"; re-test after the
  fix before you call it fixed.
- Only `no-contact-route` is yours; read the other findings for
  context (a slow phone page costs enquiries) and say so in the audit
  ([CRO audit](cro-audit.md)).
- A contact route is judged by what the client sells; a booking page or
  WhatsApp may stand in for a form ([forms](forms-and-lead-flows.md)).
- The audit sees no analytics. Conversion claims need the client's
  data; without it write "not measured".
- No claim of compliance or certification, and no promise of results.

## Quality gate

Every row has evidence, priority, effort and a check. The count in
step 1 equals the rows plus the findings sent on.

## Failure modes

- Pasting each finding as a row. Detect: rows repeat one cause.
- Ranking by the tool's level. Detect: no page type in the row.

## Effort

An hour or two for a small site [judgment].
