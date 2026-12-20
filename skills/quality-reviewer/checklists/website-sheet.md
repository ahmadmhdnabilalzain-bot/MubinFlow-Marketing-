# Website sheet: score before a verdict

Use for any website, landing page or app interface. Rules and the
scale are in [the website standard](../frameworks/website-standard.md);
the steps are in [review a website](../playbooks/review-a-website.md).
Pass the five gates, then score 0 to 4 per line. Every 0, 1 and 4
carries one line of evidence; lines 7 to 10 carry the number measured.

Verified: 2026-12-11

## Header

- Page or site, address, build version, date, scorer role.
- The scorer did not make it and read the maker's notes after scoring.
- Devices: desktop 1440 by 900, phone 390 by 844, throttled profile.

## Gates first

Pass or fail, no score; any fail returns the page unscored. Rules
and evidence in [the five gates](../frameworks/website-standard.md).

| Gate | Evidence read | Pass |
|---|---|---|
| Business fit | brief, first screen | |
| Content and IA | sitemap, headings | |
| UX and conversion | scripted main task | |
| Functionality | link check, console, form | |
| Security and SEO | headers, source, text | |

## The sheet

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | | the idea in one sentence |
| 2 | Craft | | |
| 3 | Motion | | |
| 4 | 3D or depth (N/A allowed) | | route used |
| 5 | Type | | the two faces |
| 6 | Detail | | |
| 7 | Performance | | LCP, INP, CLS, hero KB, page KB |
| 8 | Accessibility | | checks run, keyboard path |
| 9 | Arabic (N/A only if none asked) | | check and panel result |
| 10 | Mobile | | sideways scroll yes or no |

Before line 1, the design director's pass is on record
([critique](../frameworks/the-critique.md)).

Run the recognition test for line 1: an agent that has not seen
the brief gets stills with the logo and wordmark covered, plus three
brand descriptions (one true), and picks the one the page is. A miss
caps line 1 at 2 [judgment]; the method is the creative
director's "distinctive assets" test.

Slop checks that fired go under line 2 or 6 with what each saw;
overflow or clipped text at any of the eight widths goes under line 10.

## Totals

- Gates passed: ___ of 5 (all five, or no score).
- Scored lines: ___ Mean: ___ (pass line:
  `skills/creative-director/checklists/review-bar.md`).
- Lines 1, 2, 3 each 3 or more: yes / no.
- Lines 7, 8, 9, 10 each 3 or more: yes / no.
- Stops hit (list each): ___

## Verdict

- `pass`: every test above met, nothing marked `not checked` on lines
  7 to 10.
- `return`: any gate failed, any test failed or any stop hit.
  Write, per failed line, the point and the one change that cures it.
- `hold`: an automated check could not run (the accessibility walk,
  the throttled phone run). Name which and why. Nothing waits for a
  person; Arabic goes to the machine check and the panel. Only the
  client's own approval or sign-in is a hold on the client.

## Failure modes

- Scoring every line 3 to be safe: spread the scores; each 4 needs
  its evidence line.
- Scoring taste: lines 7 to 10 come from numbers.
- Passing a page seen only on desktop, or only with the sound off.
