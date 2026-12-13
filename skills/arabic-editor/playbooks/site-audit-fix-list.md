# Playbook: turn the site audit into a fix list

Trigger: the client's public site has been audited with
[site-audit](../tools.md) and `audit.json` is in the task. Output:
a fix list for the client, in the pack's own artifact where one fits.

Inputs: `audit.json` and `audit.md`; the client brief and goals.

## Steps

1. Filter `audit.json` to findings whose owner is `arabic-editor`.
   Done when the count is written down. Findings of other owners go to their
   owner untouched, with the finding id and URL.
2. Read the evidence first: URL, element, number. Done when each
   finding you keep has one example you opened yourself.
3. Group by cause, not by finding. Done when no cause appears twice.
4. List the Arabic pages for the machine Arabic check and the reader
   panel, with their URLs. Done when each is queued.
5. Set priority: now (loses visitors or enquiries today), next (worth
   doing this month), later (tidy). Revenue pages rank first
   [judgment].
6. Set effort: hours, a day, or days, from what the fix touches
   (one setting, one template, many pages) [judgment].
7. Write the list: cause, pages, fix, priority, effort, owner, how it
   is checked. Done when a reader can act on a row without a question.

## Decision points

- The audit read 30 pages at most. A larger site is sampled; never
  state a site-wide count from it.
- The audit's level is not a priority; page type and traffic decide.
- A measure is one lab reading. Say "measured once"; re-test after the
  fix before you call it fixed.
- The audit never reads the Arabic. `arabic-unread` is always open
  until the machine check and the reader panel have read the pages; you write
  the
  reading list, not a verdict.
- `arabic-digits` shows two kinds of digits in use; the choice follows
  [numerals](../frameworks/numerals-dates-currency.md) and the sheet.
- `arabic-lang`, `arabic-dir` and `arabic-mirror` belong to the
  web-developer; send them on.
- No claim of compliance or certification, and no promise of results.

## Quality gate

Every row has evidence, priority, effort and a check. The count in
step 1 equals the rows plus the findings sent on.

## Failure modes

- Pasting each finding as a row. Detect: rows repeat one cause.
- Ranking by the tool's level. Detect: no page type in the row.

## Effort

An hour or two for a small site [judgment].
