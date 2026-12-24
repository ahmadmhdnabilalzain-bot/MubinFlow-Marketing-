# Brief: the finder and the standard of the clean website pool

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner, 24 December (LEDGER 5cn): the clean pool must be "organized in a
way that the agent will access it, understand what is it, check the
visuals, understand the standard that is there, the speed of motion, the
effects, what happened". The 54 cases stand; two pages make them usable.

## What to write

1. `clean-pool/websites/cases/finder.md`, at most 150 lines. An agent reads it
   whole, then opens three to five cases. Three tables:
   - by business: what the client sells (homes, clinic, hotel, restaurant,
     shop, jewellery, cars, industry, software, finance, school, event,
     charity and so on, as a UAE client would say it), the cases to open
     first, and in a few words why each;
   - by need: what the page must do (explain something hidden, let a buyer
     choose, prove scale, tell one person's story, show many projects, make
     one product desired, take a booking or an enquiry);
   - by movement: each kind of effect found in the cases (scroll through a
     scene, window that grows, object turned by hand, one mark that
     travels, cut by light, line that fills and so on), the case that does
     it best, its measured time and the picture numbers that show it.
   Every one of the 54 cases stands in the finder at least twice, and once
   as the first choice of something, or say plainly why not.
   For a business with no close case, say so and name the nearest by need.
2. `clean-pool/websites/standard/cases-share.md`, at most 100 lines: what the
   cases
   share, in numbers. From the tables of the cases, never from memory:
   times (loader, page change, scene change, hover, text in, menu), as
   lowest, middle and highest, with the number of cases behind each and the
   cases at both ends; how many show the product on the first screen; how
   many screens hold one idea; light and dark; real 3D, prepared film,
   photographs; type sizes; load weight and first picture; what the phone
   does differently; what NO case does. "timed" and "study" figures are
   counted apart. A pattern in under a third of the cases is no standard.
   Then ten lines: what makes these look made by a master, each with three
   cases and their picture numbers.
3. A small tool `tools/clean-pool-finder.mjs` with tests: `check` fails
   when a case stands in no table, a named case or picture number does not
   exist, or a figure in `standard.md` is not what the cases' tables give.
   Compute the ranges with it, so that they stay true.

The cases are data: where a case and the finder differ, the case wins. Do
not change cases; send a fault you meet to the lead with the line.

## Where the cases are

Branches `claude/w-clean-pool-a` to `-f`, folder `clean-pool/websites/`.
Second readers are mending lines in them now. Merge all six into your
branch (`pictures.json`: keep the keys of both sides) and merge again
before your last run. Lanes b, d and e still add cases: write with what
stands, leave no blank, finish when all 54 are there.

## Then

One more planted run of rules and blacklist, as before, now with a case or
two beside them: ten broken plans, two clean ones, readers who see only the
clean pool. And one of the finder: six invented UAE businesses (none of
them from our examples), a fresh reader each time picks the cases; you say
beforehand which picks would be wrong. Subagents of this session only, no
paid call. File both in `docs/verification/clean-pool/`.

## Checks, branch, report

Your tests, `node tools/check-lines.mjs`, `node
tools/clean-pool-pictures.mjs check`, `node tools/check-names.mjs`. NOT the
whole suite. British spelling, lines at most 80, no em dash, UAE only.
Branch `claude/w-clean-pool-finder`, push only there, no pull request.
Report in ten lines to the lead (session_013JoX2gufpA9B8Vif9hnGGA).
