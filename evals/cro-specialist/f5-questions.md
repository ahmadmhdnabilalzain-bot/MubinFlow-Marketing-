# Questions F5 part 1: cro-specialist unit F5

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-13. Expert items are marked (expert).
Selection items are marked (selection).

### Q1
What is the switching equation of the four forces, and which two forces do
  pages usually neglect?

Expected: Push plus pull must exceed anxiety plus habit for a switch. Pages
  mostly sell pull; most lost sales sit in anxiety and habit.

File: library/f5/jtbd-and-language-mining.md The model

### Q2
A client's own switch interviews: how many buyers do its notes start with,
  and when does coding stop?

Expected: Five for a narrow offer, eight for a wide one; stop after the eighth
  or when two in a row add no new push or anxiety.

File: library/f5/jtbd-and-language-mining.md Switch interview

### Q3
When does a coded force count as real rather than an anecdote?

Expected: When three or more people raised it. Two is a lead, one is an
  anecdote. Count people, not mentions.

File: library/f5/jtbd-and-language-mining.md Coding the forces

### Q4
How many participants for a card sort, and what do the sources say?

Expected: 15 per language is the recommendation; older research says 20 to 30.
  Do not mix Arabic and English readers in one sort.

File: library/f5/card-sorting-and-tree-tests.md Card sort

### Q5
State the difference between open, closed and hybrid card sorts and when each
  fits.

Expected: Open: people make and name groups, used to find a structure. Closed:
  groups given, used to check labels. Hybrid: given groups plus the right to
  add.

File: library/f5/card-sorting-and-tree-tests.md Card sort

### Q6
What success score is a good tree-test task score, and what does low directness
  with high success mean?

Expected: About 80 percent or more. High success with low directness means
  people find it only by wandering: relabel. The script flags directness under
  50 percent as a judgment line.

File: library/f5/card-sorting-and-tree-tests.md Reading a tree test

### Q7
How much more likely is task success after a correct first click?

Expected: Older study: 87 percent against 46. Tree-test data: 70 percent
  against 24, about three times. Treat a wrong first click as a task about half
  as likely to finish.

File: library/f5/first-click-and-five-second.md First-click test

### Q8
Which question comes first in a five-second test, and how many participants
  read recall rates?

Expected: Open recall first (what do you remember); then purpose, audience,
  next action. 50 or more participants for recall rates; 15 finds big misses.

File: library/f5/first-click-and-five-second.md Five-second test

### Q9
Name the five lists you build from a site-search log.

Expected: Top terms; zero-result terms; refinements (second searches); exits
  after search; searchers compared with non-searchers.

File: library/f5/site-search-analysis.md Reading the log

### Q10
In GA4, how do user, session and event segments differ for the same condition?

Expected: They return different scopes: a user segment returns all activity of
  matching users, a session segment only the matching session, an event segment
  only the single event. Segments and Audiences can count differently.

File: library/f5/segmentation.md Building segments

### Q11
List the eight ResearchXL stages in order and the rule that follows from them.

Expected: Heuristic, technical, analytics, mouse tracking, qualitative, user
  testing, structure tests, then collating. Fix technical problems before
  testing; no backlog row without two kinds of evidence.

File: library/f5/research-led-model.md The eight stages

### Q12
Why does an anti-flicker snippet slow a page and what timeout does the pack set?

Expected: It hides content until the test script is ready and is synchronous,
  so it blocks rendering. Timeout 500 to 1,000 ms; send timeouts to control and
  flag them.

File: library/f5/test-engineering.md Flicker

### Q13 (expert)
What did the own flicker run show on 2026-12-13?

Expected: With a 600 ms simulated tool delay: no snippet showed the original
  for 598 ms; a hide snippet showed it for 0 ms but left the page blank 600 ms;
  a server-rendered variant showed neither.

File: library/f5/test-engineering.md Flicker

### Q14 (expert)
A server-chosen variant sits behind a CDN. What must the cache do?

Expected: Include the assignment (cookie value) in the cache key, or the first
  visitor's version is served to everyone and arms look equal or show a ratio
  error.

File: library/f5/test-engineering.md Caching and edge

### Q15 (expert)
How do you ramp a running flag experiment without breaking the sample ratio?

Expected: Keep the arm split the same and change overall exposure (20 percent
  exposure with a 50/50 split). Changing the split mid-test breaks the ratio.

File: library/f5/feature-flags.md Exposure

### Q16 (expert)
Which flag identity choice is compatible with bootstrapping in PostHog?

Expected: Device bucketing. Experience continuity (same person across login) is
  not compatible with bootstrapping.

File: library/f5/feature-flags.md Who is the same person

### Q17 (expert)
In GrowthBook, what is hashed to assign a variation, and what happens if the
  attribute is missing?

Expected: The hash attribute value with the experiment's random seed (fixed per
  phase). If missing, the experiment is skipped and the next rule applies, so
  log the fall-through.

File: library/f5/growthbook-setup.md Steps; Pitfalls

### Q18 (expert)
How should an email-like attribute be used for targeting in GrowthBook?

Expected: Mark it a secure attribute, enable hashing in the SDK connection, and
  hash it with SHA-256 plus the organisation's salt before passing it to the
  SDK.

File: library/f5/growthbook-setup.md Steps; feature-flags.md

### Q19 (expert)
At what p-value do you stop for a sample-ratio problem, and when is it first
  checked?

Expected: p below 0.001; at the soft launch after about 1,000 visitors, then
  again on the observed counts. Example: 9,400 against 8,600 at 50/50 gives p
  about 2.5e-9; 9,013 against 8,987 gives p 0.85.

File: library/f5/experiment-qa.md Soft launch; test-build-marsa-furniture.md

