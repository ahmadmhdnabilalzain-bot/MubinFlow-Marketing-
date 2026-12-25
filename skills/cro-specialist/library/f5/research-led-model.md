# A research-led CRO model: from evidence to a ranked backlog

Use at the start of a CRO engagement, on a quarterly reset, or when
the test ideas on the table come from opinion. Not for a one-off page
review; [CRO audit](../../playbooks/cro-audit.md) is the lighter route.

Decision rule: no test enters the backlog without at least two kinds
of evidence behind it; an idea with one kind is a lead, not a test.

Map: the stages from "The eight stages"; combining evidence from "Two
kinds of evidence"; the sprint from the
[research sprint](research-sprint.md); choices at the end.

## The eight stages

The ResearchXL model from CXL and Speero runs in order: heuristic
analysis, technical analysis, analytics analysis, mouse-tracking
analysis, qualitative research (surveys, polls), user testing, and
last, collating insights into a plan [S5512][S5513]. Mapped to this
pack:

1. Heuristic review: [heuristic
   evaluation](../../playbooks/heuristic-evaluation.md). Findings are opinion
   until validated [S5512]; run it with two reviewers who score apart and then
   merge [S5513].
2. Technical: speed, browser and device conversion gaps, broken forms ([page
   speed](../../frameworks/page-speed-and-mobile.md)). Fix before testing; a
   site that breaks on one browser invalidates a result.
3. Analytics: funnel, segments, search
   ([analytics](../../frameworks/analytics-for-cro.md),
   [segmentation](segmentation.md), [search](site-search-analysis.md)). It
   gives the what, not the why [S5513].
4. Mouse tracking: maps and replay
   ([Clarity](../../playbooks/clarity-settings.md)). A map built on 34 users is
   not to be trusted [S5512]; in this pack read direction from a few hundred
   sessions per device.
5. Qualitative: [survey design](../../frameworks/survey-design.md),
   [JTBD](jtbd-and-language-mining.md).
6. User testing: [usability
   tests](../../playbooks/usability-tests-and-interviews.md),
   [first-click](first-click-and-five-second.md).
7. Structure tests: [card sort and tree test](card-sorting-and-tree-tests.md)
   where findability is the issue.
8. Collate: one table of issues, each with its evidence kinds, then
   [hypotheses and backlog](../../playbooks/hypotheses-and-backlog.md).

## Two kinds of evidence

Evidence kinds: quantitative (analytics, search log, maps), observed
(replay, usability), stated (survey, interview), expert (heuristic).
An issue backed by quantitative plus observed or stated evidence goes
to the top; expert alone goes to "check". Write the kinds in the
backlog row.

Starting point: all eight stages for a client with 10,000 visits a
month; stages 1 to 3 and 5 for under 3,000, because stages 4 and 6
need traffic or people. Depart: a client with a launch in six weeks:
run stages 1, 2, 3 and 6 with five task-visitor runs.
Trap: running a stage to feel thorough when nothing in it can change a
decision; skip the stage and say so. Another: ranking by who shouted.

## Choosing

- Full model: fits a package with a 90-day horizon and a client who
  shares its call notes and chats; does not fit a two-week assessment.
- Compressed model (stages 1, 2, 3, 5): fits assessment-conversion work
  from outside ([assess from outside](../../playbooks/assess-from-outside.md)).
- Opinion-led design review: fits an owner who has already decided and
  wants a sanity check; label it as such.
Failure modes: skipping the technical stage; a backlog that never
cites its source; research that finishes after the test slot opens.
First check when tests keep losing: how many backlog rows had two kinds
of evidence?
