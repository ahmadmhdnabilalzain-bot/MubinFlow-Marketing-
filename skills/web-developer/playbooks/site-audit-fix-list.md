# Playbook: turn the site audit into a fix list

Trigger: the client's public site has been audited with
[site-audit](../tools.md) and `audit.json` is in the task. Output:
a fix list for the client, in the pack's own artifact where one fits.

Inputs: `audit.json` and `audit.md`; the client brief and goals.

## Steps

1. Filter `audit.json` to findings whose owner is `web-developer`. Done when
   the count is written down. Findings of other owners go to their
   owner untouched, with the finding id and URL.
2. Read the evidence first: URL, element, number. Done when each
   finding you keep has one example you opened yourself.
3. Group by cause, not by finding. Done when no cause appears twice.
4. Split each cause by who fixes it: a setting, a theme or
   template change, or code. Done when each has one of the three.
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
- Errors, mixed content and a missing `lang` or `dir` come before
  speed: they break pages. Speed rows follow `core-web-vitals`
  ([speed](core-web-vitals.md)); any change goes through
  [pre-launch QA](pre-launch-qa.md).
- `arabic-dir`, `arabic-lang` and `arabic-mirror` are machine signs;
  [bilingual RTL](bilingual-rtl-pages.md) decides the layout.
- No claim of compliance or certification, and no promise of results.

## Quality gate

Every row has evidence, priority, effort and a check. The count in
step 1 equals the rows plus the findings sent on.

## Failure modes

- Pasting each finding as a row. Detect: rows repeat one cause.
- Ranking by the tool's level. Detect: no page type in the row.

## Effort

An hour or two for a small site [judgment].

## Choosing

- **Group by cause, or list by finding**: by cause whenever several
  findings come from one template, plugin or setting; by finding only
  for a one-off.
- **Rank by revenue page, or by severity**: revenue pages first, then
  errors and missing `lang` or `dir`, then speed rows. The tool's level
  is not a priority.
- **Sample, or crawl everything**: the audit reads 30 pages at most; a
  larger site is sampled and the count is never stated site-wide. Ask
  for a full crawl when the client wants a site-wide number.
- **Fix now, or hand on**: findings owned by another agent go on
  untouched, with finding id and URL.
- **Does not fit**: a site not yet public, which needs the staging
  checklist instead.
- **Trap**: calling a row fixed on one lab reading. Re-test after the
  fix.
