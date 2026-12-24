# Test-case design for a deliverable: what to try, and why those

Read before you write a review plan for a page, a form, a caption file, a
bilingual set or any piece that must work across inputs. A checklist says
what must be true; a test case says which input proves it. This file
chooses the inputs. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host.

## What was read and run

- Terms read in the ISTQB glossary: equivalence partitioning, boundary
  value analysis, pairwise testing, error guessing [S7503].
- Read 2026-12-14: NIST SP 800-142 (2010) and the NIST combinatorial
  testing project page: most faults come from one or two parameters,
  fewer from three or more; equal fault detection to exhaustive runs at
  20X to 700X smaller test sets in several studies [S21002][S21003].
- Run here: a greedy pairwise generator (Python, a dozen lines) on three
  matrices; the counts below are its output [run here]. No tool was
  installed. The techniques are those of software testing, applied to
  creative deliverables by this pack [judgment].

## 1. Equivalence partitions

Idea: inputs the piece treats alike form a class; test one of each class,
not ten of one [S7503]. The partitions come from the brief and the spec,
not from the maker's work.

Rule: list every input that varies, split each into valid and invalid
classes, write one case per class, then add cases for the boundaries.

- Starting point for a caption line: valid (1 to 42 characters wide,
  32 upright, 1 to 2 lines), invalid (0 characters; 43 or more; 3 lines; a line with a break
  inside a name). The 42 comes from the timed-text file
  ([timed text](../measured-qc/timed-text-conformance.md)).
- For a UAE phone field: valid mobile form, valid landline form, with and
  without the country code, Arabic-Indic digits, spaces and dashes,
  letters, too short, too long.
- For a price line: whole AED, AED with fils, "from" prices, a range, zero,
  a very large price, Arabic-Indic digits, a thousands separator.
- For a bilingual set: Arabic only, English only, both, a Latin name
  inside Arabic, a number inside Arabic, an emoji, a very long name.

Depart when: the classes are not independent (a long Arabic name changes
the layout and the font fallback together); then test the combination as
one class, or use the pairwise method below.

Trap: choosing "typical" inputs. Typical inputs sit in one class and prove
one thing; the faults live at the edges and in the classes nobody wrote.

## 2. Boundary values

Faults gather at the edges of a class, so test the edge, the value just
inside it and the one just outside [S7503].

Rule: for a limit L test L - 1, L and L + 1 (or the smallest step on
either side for a continuous value).

- 42-character caption limit: 41, 42 and 43 characters; the 43rd breaks
  the line or the rule.
- A headline that must fit a 1080-pixel-wide card in two lines: the
  shortest, the longest approved and one word longer; in each language.
- A 30-second slot: 29.9, 30.0 and 30.1 seconds; a platform that
  enforces the limit refuses the 30.1 and one that does not accepts it,
  so the row names the platform ([specs](../../../platform-specs/SKILL.md)).
- A 150-word legal footer on a 6-line space: the 149th, 150th and 151st
  word shows whether it wraps into the next element.
- A discount of 0, 1, 49, 50 and 100 per cent shows how the template
  prints "off", rounds, or breaks.

Trap: testing the limit only. The case one past the limit shows what
the piece does when the limit is broken: it truncates, overflows or
prints a wrong number.

## 3. Pairwise: many settings, few runs

When a deliverable varies on several settings at once (viewport,
language, browser, theme), the full product is large and most faults come
from one setting or a pair of them. Pairwise testing covers every pair of
values at least once [S7503]. The basis is NIST's finding that most
failures come from one or two parameters, progressively fewer from three
or more [S21003]; those studies are of software, so for a creative
deliverable the pair rule is a [judgment] carried over, not a measured
rate.

Counts from the generator [run here]:

- 3 viewports, 2 languages, 3 browsers, 2 themes: 36 full, 9 pairwise.
- 4 viewports, 2 languages, 3 browsers, 2 themes, 2 text sizes: 96 full,
  12 pairwise.
- 3 values on each of 5 settings: 243 full, 15 pairwise.

Rule: pairwise for the matrix, plus every single setting at its worst
(smallest viewport, longest language, oldest engine), plus the one
combination the brief names as the main use.

Depart when: a fault needs three settings together (a rare case); add the
one triple the history shows. Do not use pairwise where a failure of any
cell is critical and the matrix is small enough to run in full (a 4-cell
print proof).

Trap: reading 9 passing runs as "all 36 pass". Pairwise finds pair faults;
it says nothing of a three-way fault (NIST's t-way method raises t to 3
or more where the history shows it [S21002]). Write "pairs covered" in
the record.

## 4. Decision tables and error guessing

- Decision table: for rules of the form "if A and B then C" (a claim needs
  a source when it is comparative and numeric; a post needs a label when
  it is paid or a gifted item), list each condition as a column and each
  combination as a row; each row is a case. A table with 3 conditions has
  8 rows and shows at once the rows the rules never decided [judgment].
- Error guessing: add cases from what has failed here before: the fault
  catalogue, the last three returns, the client's old complaints
  [S7503][judgment]. Write them as a short list kept per client.

## 5. From cases to a plan

Write each case as: input, what must happen, the row it proves, the
tool or eye that judges it. Order by cost of a miss, cheapest check first
inside each tier. A plan the owner can read has under 40 cases for a
page, under 20 for a film, under 60 for a bilingual set [judgment].

## 6. Choosing

- **A form, a price, a caption or any field with a limit:** partitions and
  boundaries. Fits the pre-launch run of a booking page.
- **A page or a set across devices and languages:** pairwise plus worst
  cases. Fits a site with an Arabic edition and three engines.
- **A rule set (claims, labels, regulator rows):** a decision table. Fits
  the label-the-piece step.
- **A new client with no history:** all of the above at the smallest
  size, then error guessing from the first return.
- Rejected here: "test everything". It is never finished and hides what
  was left out; a plan names what it did not try.
