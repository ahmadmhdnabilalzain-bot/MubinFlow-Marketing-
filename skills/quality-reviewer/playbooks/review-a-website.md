# Review a website against the minimum standard

Read when a landing page, site or app interface arrives for a verdict.
The bar is [the website standard](../frameworks/website-standard.md);
you fill [the sheet](../checklists/website-sheet.md). You never fix,
edit or restage the page ([independence](../frameworks/independence.md)).

Verified: 2026-12-11

## Steps

Before step 2 measures anything, run steps 1 to 4 of
[critique rendered work](critique-rendered-work.md): look at the
page, read the shelf in [websites index](../../taste/library/websites/index.md)
and write the design director's pass. The numbers below may lower
that level; they never raise it.

1. **Take the brief and the address.** Done when you hold the staged
   address, the client brief, and the web developer's build file with
   its written budgets and its fallback screenshots.
2. **Load it three ways**: desktop 1440 by 900, phone 390 by 844, and the
   throttled phone profile. Done when you have one screenshot of each first
   screen and the numbers LCP, INP, CLS, hero KB and page KB for lines 7 and 10.
   [judgment] Then render the page at every width of the list (320, 390,
   768, 1024, 1440, 1920 px and a phone held sideways) and run the slop checks
   in `packages/site-judge`; record each check that fired with what it saw, and
   any sideways scroll or clipped text by width.
3. **Scroll the whole page at normal speed** on desktop and phone,
   with sound off, then on. Done when you can write the idea in one
   sentence (line 1) and name each moving thing's purpose (line 3).
4. **Turn the features off one at a time**: WebGL off, reduced motion
   on, script off. Done when each state loads a complete, usable page
   or you have a stop.
5. **Keyboard pass**: tab through every control; check focus is
   visible and the order is right. Done when line 8 has a result or
   `not checked: accessibility walk`; run the walk in Chromium (every
   control named, reachable and operable, focus visible, task done).
6. **Arabic edition** (only where the client asked for Arabic): open it,
   check `dir`, `lang`, mirrored composition, no broken joins in moving
   text; run the machine Arabic check and the reader panel. Done when
   line 9 has their results or the page is held until they have run.
7. **Check the page is not a copy**: compare against the studied
   references in the web developer's teardowns only for structure; a
   page that reproduces another site's design is a stop. [judgment]
8. **Fill the sheet and total it.** Done when every line has a score or
   `N/A` or `not checked`, with evidence where the sheet asks.
9. **Write the verdict.** `pass`, `return` or `hold`. A return lists,
   per failed line, the point and the one change that cures it, and
   the pass is sought again from the same reviewer or a fresh one.

## After launch
Lab figures are one run. For our own site name the field check, its
owner and date; on a client's site we keep no watch (4qt, 4rz)
([field data](../frameworks/field-data-after-launch.md)).

## Limits

- The throttled phone run and the Arabic checks are automated
  (`docs/standards/automated-review.md`); until they have run, mark
  them `not checked` and hold, never guess.
- Your tools give no frame rate (a film marked `gpu: false` drew in
  software); sizes and counts are measured. Write `not checked: frame
  rate`. [judgment]
- Never describe a page you did not load as seen.

## Numbers behind the lines (read 2026-12-14)

- Lighthouse's performance score is a weighted mean: first contentful
  paint 10 per cent, speed index 10, largest contentful paint 25,
  total blocking time 30, layout shift 25 (version 10); 90 to 100 is
  good, 50 to 89 needs improvement [S15613]. A single score hides
  which metric failed: always quote the metric.
- Pass at the 75th percentile of real loads for all three Core Web
  Vitals; the lab run only says "would likely" [S6809].
- A score can be raised by blocking-time work that leaves the page
  worse to use: read the page too.

## Traps

- Quoting a Lighthouse score as the verdict: it is one lab run.
- Testing the staging address with a cache warm: first-visit numbers
  differ; clear the profile.
- Calling the page "accessible" from the automated pass: the walk is
  the check; automated tools see only part.
- Skipping the Arabic edition because the brief is English.

## Choosing

- Brand or portfolio site with 3D: judge the idea and the fallback
  first, numbers second; why: a budget miss can be cured, a missing
  idea cannot. Not for a transactional page.
- Lead-capture or booking page: speed, forms and the keyboard walk
  weigh most; motion is judged only for harm.
- No field data yet: `held: no field data` plus the lab row; never
  "passes".
- Page fails one line only: `return` with the one cure; `hold` when a
  stop (copy of another site, no fallback) applies.
