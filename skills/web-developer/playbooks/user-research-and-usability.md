# Playbook: user research and usability testing

Verified: 2026-12-10

**Trigger**: a redesign, a new flow, a conversion problem that
analytics cannot explain, or a client who argues from taste.
**Inputs**: the question, the page or prototype, analytics, the
audience notes.
**Output**: a research plan, then a findings report with severity and
fixes; both attached to the build.

A senior tests with people before arguing: analytics show what
happened, research shows why. [judgment]

## What the agent can and cannot do

- Cannot: sit with a participant, run a call, watch a face, recruit.
  The agency has no people in the loop (4cx, 4er): use the blind task
  visitors and the accessibility walk in
  `docs/standards/automated-review.md`, and write the residual risk
  as UNVERIFIED in the plan.
- Can: write the plan, tasks, script, screener, consent text and
  analysis template; analyse recordings, notes and transcripts a
  person supplies; run an expert review of a live page from
  `site_look` facts and screenshots.

## Pick the method

- **Heuristic evaluation** (no participants, one day): three to five
  evaluators each judge the page against the ten usability heuristics
  (system status, real-world match, user control, consistency, error
  prevention, recognition over recall, flexibility, minimal design,
  error recovery, help); one evaluator misses many faults. [S184][S187]
- **Blind task run** (qualitative): 5 blind model visitors per
  distinct audience, given only the task, give most of the benefit; 3 to 4 per
  group when groups overlap; 2 for tiny projects; repeat after fixes. [S183]
- **Quantitative study** (statistics): at least 20 users. [S183]
- **Card sort:** open sort with at least 15 users per group; use a
  tree test instead of a closed sort to check a structure. [S183][S186]
- **Interviews:** replaced by blind model visitors asked what they
  expected at each stall; findings are not quoted as people.
- **Survey:** only for scale; closed questions; small samples mislead.

## Run a usability test, step by step

1. **Write the questions** the test must answer (three at most).
   Done when each maps to a decision.
2. **Choose tasks as goals, not instructions**: "You need an AC service
   for Saturday; find a price and book" rather than "click Services".
   Four to six tasks, 30 to 45 minutes total. [judgment]
3. **Set the visitors**: 5 blind model visitors per group, given only
   the task (no brief, no code); include both languages if the site
   has both, and the phone profile. Done when each group is set.
4. **Note the privacy line:** no real person is contacted or
   recorded; the visitors are models and the report says so.
5. **Pilot** with one visitor; fix the task wording.
6. **Run** each visitor on its own; nobody leads or helps. Record
   time, steps and where each stalled.
7. **Score** each task: success, partial, fail; time; errors; a
   single ease rating 1 to 7.
8. **Measure satisfaction** with the System Usability Scale after the
   tasks: 10 questions, score 0 to 100; the average across 500 studies
   was 68, so a score under 68 is below average. [S189]
9. **Analyse:** list each problem once, with the number of people who
   met it, then rate severity (blocks task, slows, annoys). [judgment]
10. **Report:** the fix for each problem, ordered by severity times
    frequency, with a clip or a quote. Done when each finding has an
    owner.

## Heuristic evaluation by the agent

When no testing is possible: run the ten heuristics over `site_look`
pictures on desktop and mobile, record each issue as page, heuristic,
evidence, severity, fix. State that it is an expert review; the blind
task run is the user-facing evidence, and it is by models.

## Arabic and UAE points

- Test in the visitor's language; Arabic visitors; note
  dialect and register in the labels.
- Test on the throttled phone profile (390 by 844, touch).
- WhatsApp is an expected contact route; check that people find it.
- Cultural norms around photos of people, gender and family differ:
  test imagery with the real audience.

## Failure modes

- Leading questions ("Do you find this clear?").
- Testing colleagues, not the audience.
- Ten problems reported with no order.
- Fixing everything at once, so nobody knows what helped.
- Recording sessions without consent.

## Worked example: Daleel Home Care

Question: why do Al Ain visitors not book? Five Arabic-speaking
residents, phone, three tasks. Four of five miss the area selector
because it opens as a native list under a sticky banner. Severity:
blocks task. Fix: show two area buttons. Retest with three new users
after the change (figures here are illustrative).
