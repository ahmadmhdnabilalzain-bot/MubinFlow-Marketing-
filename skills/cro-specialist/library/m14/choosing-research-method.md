# Choosing the research method for the question

Verified: 2026-12-14; NN/g's map of 20 methods re-read that day
[S18137]: methods sit on three axes (what people say against what they
do; qualitative against quantitative; context of use), most projects
gain from more than one method, and usability studies and field studies
sit between the stated and the observed, leaning to the observed. The
question-to-method map below is the agency's reading of that frame
[judgment]. Read when a client says "we need research" or
the backlog is full of opinion, and before you spend a week on a
method that cannot answer the question. Each method has its own
file; this file is the map from question to method, with the
why-not for the near alternative.

## Rule

Sources: the rule restates NN/g's advice to combine methods and to weigh
what people do above what they say [S18137].


Start from the decision the research will change, then the kind of
question: where (behaviour at scale), why (motive and words), can
they (task success), which (preference between options). Pick the
cheapest method that answers that kind of question for this traffic.
Two methods that agree beat one that is large.

## The map

- Where do people leave, and how many? Quantitative: funnel and
  segment analysis ([analytics for CRO][ana], [segmentation][seg]).
  Needs events you trust; fails on thin traffic and says nothing of
  why.
- Why do they leave? Session replay and heatmaps for what they did
  ([replay and privacy][rep]), the client's notes and chats for why
  ([jobs to be done and language][jtbd]). Fails when the replay
  sample is tiny or a note records wishes, not what happened.
- Can they find or do it? Task tests: first click and five-second
  ([first click][fc]), tree tests for menus ([card sorting and tree
  tests][tree]), blind `task-visitor`
  runs ([usability tests][ut]). Fails when a model lead is taken as a
  person's behaviour.
- Which words or layout do they prefer? Preference tests and
  surveys ([survey design][sd]); trust the choice less than the
  reason given. Fails as proof of conversion.
- Does it change behaviour? An A/B test, or before-after and
  switchback when traffic is thin ([low traffic][low]). Only after
  the above has produced a hypothesis.
- What do they type into search? Site search analysis
  ([site search][ss]); cheap, and strongest for catalogues.

## Starting points by traffic [judgment]

Under about 2,000 visitors a month on the page: chats, client notes,
replays and first-click tests; no A/B test. 2,000 to 20,000: add
funnel and segment analysis and sequential or before-after reads.
Above that: the full programme with tests. The numbers are a start;
size the test from the baseline and the smallest effect that would
change the decision ([test statistics][stat]).

## Traps

Starting with a survey because it is easy; asking "would you buy"
(report what they did last time); recruiting from the client's
mailing list only (we recruit no one); running replay on a page that
shows card fields without masking; treating five tests as a sample.

## Depart when

Time is days: run the heuristic review ([heuristic evaluation][heu])
and one first-click test, and label the output as expert opinion.
The client has no data and no traffic: the client's own notes and
messages plus blind `task-visitor` runs; we interview no one.

## Choosing

- Clinic, 900 visits a month, bookings by WhatsApp. Fits: the
  client's notes, chat log mining, a first-click test. Does not fit: an
  A/B test. Near alternative: a survey: no sample to trust.
- Furniture shop, 40,000 visits, checkout drop-off. Fits: funnel by
  device, replays of the drop step, then a test. Does not fit: card
  sorting (the menu is not the problem). Near alternative: a
  usability test: later, to find the why.
- Logistics firm rebuilding its menu. Fits: card sort then tree
  test. Does not fit: heatmaps. Near alternative: first-click: tests
  one label at a time.

[ana]: ../../frameworks/analytics-for-cro.md
[seg]: ../f5/segmentation.md
[rep]: ../../frameworks/session-replay-and-privacy.md
[jtbd]: ../f5/jtbd-and-language-mining.md
[fc]: ../f5/first-click-and-five-second.md
[tree]: ../f5/card-sorting-and-tree-tests.md
[ut]: ../../playbooks/usability-tests-and-interviews.md
[sd]: ../../frameworks/survey-design.md
[low]: ../../playbooks/low-traffic-pages.md
[ss]: ../f5/site-search-analysis.md
[stat]: ../../frameworks/test-statistics.md
[heu]: ../../playbooks/heuristic-evaluation.md
