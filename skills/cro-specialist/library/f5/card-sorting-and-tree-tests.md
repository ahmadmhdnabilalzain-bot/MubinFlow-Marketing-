# Card sorting and tree testing: fix the menu before the page

Our runs: the people below are blind `task-visitor` runs, a lead until
a second source agrees. We recruit no one; the head counts come from
research with people.

Use when visitors cannot find a service, product or page, when a menu is
being redesigned, or when a site search log shows people hunting for
things that exist. Not for a one-page site or under about 15 pages; read
[heuristic evaluation](../../playbooks/heuristic-evaluation.md) instead.

Decision rule: card sort to learn how people group things, tree test to
prove a structure works, and never redesign a menu on opinion when 15
participants and a free afternoon can settle it.

Map: card sorts from "Card sort"; tree tests from "Tree test"; reading
the numbers from "Reading a tree test"; method choice from "Choosing".

## Card sort

1. List 30 to 60 items: real pages, products or services in the
   client's words (both Arabic and English if the site has both).
   Over 60 tires people; split by section [judgment].
2. Pick the type. Open: people make and name their own groups, used to
   find a structure. Closed: groups are given, used to check one. Hybrid:
   given groups plus the right to add [S5500].
3. Recruit 15 people from the real audience for each language. A
   firm recommendation is 15; the older research says 20 to 30
   [S5501]. Done when each has a recorded sort.
4. Run it unmoderated in a tool or on paper cards for a moderated
   session; for moderated, ask people to think aloud.
5. Read it: the agreement matrix (how often two cards sit together),
   the names people give groups, and the cards nobody could place.
   Cards nobody could place are label problems, not user faults.
6. Output: a draft structure of two levels, with group names taken from
   participants' words.

Starting point: open sort first, 15 people. Depart: a client with a
fixed structure from regulation or a parent brand: use a closed sort
only to check labels. Trap: mixing Arabic and English readers in one
sort; they group differently and the result averages to nothing.

## Tree test

A tree test shows the proposed menu as plain text, no design, and asks
people to find an item for a task.
1. Write 8 to 10 tasks from real jobs, each with one correct place (or
   two accepted). Phrase them as a need ("you want to book a scale
   and polish"), never with the menu's own words.
2. Recruit 30 or more people for a result you will act on; 15 only
   finds big failures [judgment].
3. Run the tree for the current menu and the proposal, to different
   people, same tasks.
4. Compare per task. Fix any task below the bar in "Reading a tree
   test", re-run only the changed branch.
Done when the proposal beats the current menu on the weakest tasks.

## Reading a tree test

- Success: the share who ended on the correct place. About 80 percent or
  more is a good task score [S5503]. A 67 of 100 means 67 percent [S5502].
- Directness: the share who went to the right place at once, with no
  backtracking [S5502]. Success high but directness low means people
  find it only after wandering: relabel, do not celebrate. The
  script flags directness under 50 percent [judgment].
- First click: people whose first click is right finish far more
  often (about 70 percent against 24 in tree-test data) [S5504].
- Read the "wrong places" table: the label people choose instead names
  the confusion. Rename or cross-link that pair.
- Time and path are weak signals alone.
Trap: a tree test cannot judge visual design, search or filters; it
tests labels and grouping only.

## Choosing

- Card sort (open): fits a new or rebuilt site, or a catalogue of 40 or
  more items; does not fit a menu you only want to check.
- Closed sort: fits a quick label check with 10 people; says nothing
  about structures you did not offer.
- Tree test: fits proving a menu before build or after a card sort;
  does not fit a flow with filters or search.
- First-click test ([first-click and
  five-second](first-click-and-five-second.md)): fits a built page; cheaper but
  tests one screen.
- Site search log ([site-search-analysis](site-search-analysis.md)):
  fits any live site as the first step, free, and shows the words people
  use; it lacks people who gave up before searching.

## Tools and what was run

Optimal Workshop (card sorting, tree testing) has a free tier with
limits; paid plans need the owner. Maze and Lyssna offer tree tests
on paid plans: needs the owner. Free route: paper cards and a shared
sheet, or a spreadsheet of tree tasks answered by 15 people by form.
Nothing was bought. The scoring script
[score-tree-test.mjs](../../scripts/score-tree-test.mjs) was run on
2026-12-13 on an invented 30-response sample; the output is in the
[Noor Dental example](research-sprint-noor-dental.md).

Failure modes: tasks that contain the label text; 5 participants; a
tree with 4 levels deep for a 20-page site; calling 60 percent success
"fine". First check when a new menu loses clicks: were the old labels
kept for the top three tasks?
