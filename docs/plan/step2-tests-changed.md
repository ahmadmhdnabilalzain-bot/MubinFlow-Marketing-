# Step 2: what changed in the tests

Compared: main `030b8e90ab` with core `c4ca9bc561`
(`claude/w-closed-loop`). Later heads add to these files.

## Method

- `git diff --find-renames` over test files, kits and fixtures: 1164
  files, 754 new and 410 changed; none deleted or renamed as a file.
- Every `test()` and `it()` of main in a changed file was matched to one
  in core by title, then by likeness of its body.
- Only assertions were compared (`expect`, `assert`), plus constants in
  capitals and test tables. A changed input or stand-in answer under an
  unchanged assertion is not listed.
- "why" is the commit that last wrote the line, as its subject says.

## Totals

| class | what | count |
|---|---|---|
| a | tests of main with no match in core | 23 |
| b | existing tests newly skipped or todo | 0 |
| b | new tests that carry skip, todo or a run condition | 3 |
| c | tests with an assertion changed or gone | 170 |
| c | files whose shared helper assertion changed | 4 |
| d | renamed with the same assertions | 8 |
| d | moved to another file with the same assertions | 0 |
| new | tests in core with no match in main | 2468 |

Class c is in `step2-tests-changed-01.md` to
`step2-tests-changed-09.md`.

Of the 23 in class a, some are replaced by a test under another title:
the review-ci-legs matrix test (now "every test file is in exactly one
job"), the public page consent test (now a table of answers), the silent
writer test of cards drop (now "asked three times, then held") and the
two talk-maker tests (split into named tests). The picture-remake ones
follow the rule of commit 436c45759: no composed step after two pictures.

## b. Skip, todo and run conditions (all on new tests)

-  packages/site-look/tests/launch-quiet.test.ts:20 "calls no host of its own"
  runIf (a new test)
-  tools/talk-clock-kinds.test.mjs:101 "floor-guide is on the app clock" {todo:
  'the clock for it is ' + 'built by another worker (8ec0cc298c and a read-back
  of ta (a new test)
-  tools/talk-one-clock.test.mjs:17 "engine and tools name the same minute for
  every wake" {skip} (a new test)

## a. Tests of main with no match in core

1. packages/arabic-gate/tests/talk-ruling.test.ts
  lifts no checker's finding the reader did not clear
  -  why (commit): f7c47d09d Arabic gate: a "stands" lifts no reader's fault;
    new wording frees it

2. packages/marketing/tests/marketing/services/intake-needs.test.ts
  captures a public page only on the client's own yes
  -  why (commit): 94a71ce92 Two seats read a client's words; both must say yes

3. packages/worker-service/tests/website-waiting.test.ts
  goes on without a refused picture and tells the client once
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

4. tools/cards-drop-talk.test.mjs
  a silent writer is asked twice, then the run stops
  -  why (commit): 0a61acca5 Five silent kinds come back with nothing made
    twice; cards drop holds silence

5. tools/picture-maker-words.test.mjs
  a composed step is answered by the maker seat
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

6. tools/picture-maker-words.test.mjs
  a maker seat that says nothing is refused
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

7. tools/picture-remake.test.mjs
  the points are what the review lists
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

8. tools/picture-remake.test.mjs
  refused every time, the order goes on without the picture
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

9. tools/picture-remake.test.mjs
  asking for another picture reopens the part, once
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

10. tools/picture-remake.test.mjs
  a remake that fails or is not connected is paid once, then the other ways
  -  why (commit): c7b89d36d Film script, direction, loop review and lettering
    pass only by the change

11. tools/picture-remake.test.mjs
  with no maker at all the step is composed at once
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

12. tools/picture-remake.test.mjs
  only a composition with no picture is signed without a review
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

13. tools/picture-remake.test.mjs
  5dg: the picture step\'s second read ends on a confirmed talk
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

14. tools/picture-remake.test.mjs
  the director\'s no is filed as the review says it, whole
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

15. tools/picture-remake.test.mjs
  5dg: with no seat to end its talk the second read is not bought
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

16. tools/review-ci-legs.test.mjs
  the matrix names every leg of the split, and no other
  -  why (commit): 66a122286 Kill walks have their own CI job, one file at a
    time, in smaller parts

17. tools/review-picture-models.test.mjs
  the website maker has a door for every listed model
  -  why (commit): 436c45759 Picture spend rule: one new picture, then held,
    never composed

18. tools/review-talks-ruled-rows.test.mjs
  the maker is given the ruling before the step is composed
  -  why (commit): 24f149735 Talks: media review and loop rows go to the order
    they name

19. tools/review-talks-ruled-rows.test.mjs
  a composition the director turns down holds, and is read once
  -  why (commit): 24f149735 Talks: media review and loop rows go to the order
    they name

20. tools/talk-maker.test.mjs
  ${name}: held unless new and taken
  -  why (commit): no commit found

21. tools/talk-maker.test.mjs
  hand-over: the same answer holds the order; a new one ends it
  -  why (commit): no commit found

22. tools/talk-ruling-acted.test.mjs
  a composed step ruled not to stand stops, and stops again
  -  why (commit): 24f149735 Talks: media review and loop rows go to the order
    they name

23. tools/website-talks.test.mjs
  R16: a ruling to go on lets the step and the approval pass
  -  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

## d. Renamed, same assertions

-  apps/web/tests/chat-desk-turns.test.ts
  old: says so and tells the team after the third
  new: says so and tells the team when the third retry fails

-  apps/web/tests/pay-page-on-change.test.ts
  old: closes the page when the act is taken
  new: closes the page when an answer in hand goes missing

-  packages/engine/tests/marketing/talk-cancel-ruled.test.ts
  old: keeps no verdict (stands %s)
  new: keeps no verdict where the work stood

-  packages/marketing/tests/marketing/services/talk-build-stands.test.ts
  old: that does not stand is owed until the next change
  new: that does not stand is owed until a change is handed in and passed

-  packages/worker-service/tests/kill.test.ts
  old: is replaced, and the step runs once more from its start
  new: is replaced; the step is held, and runs once on a person's answer

-  tools/ruling-made-thing.test.mjs
  old: the judge dies on the remade thing: a rerun asks again, passed
  new: the judge dies on the remade thing: asked again on the clock, passed

-  tools/ruling-made-thing.test.mjs
  old: the judge dies on the remade thing: a rerun asks again, held
  new: the judge dies on the remade thing: asked again on the clock, held

-  tools/talk-ruled-again.test.mjs
  old: "stands" after a question from each side
  new: an express take-back lifts it, written as an event, both confirm
