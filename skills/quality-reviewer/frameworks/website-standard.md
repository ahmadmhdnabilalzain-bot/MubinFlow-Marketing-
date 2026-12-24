# The website standard: the minimum, and how to score it

Read before reviewing any website, landing page or app interface,
ours included (`LEDGER.md` 4ei, 4el). The owner set the work in six
galleries of 3D and award-level sites as the minimum standard. This
file turns that into a sheet a reviewer can score and two reviewers
can agree on. The scored sheet is in
[the website sheet](../checklists/website-sheet.md); the steps are in
[review a website](../playbooks/review-a-website.md); the techniques
the makers use are in the web developer's
pack (`skills/web-developer`).

Verified: 2026-12-11

## What the standard is built on

- Twenty-six sites were studied: eighteen from the studio's own case
  pages with the accolades it claims, and eight loaded in the browser.
  [S35] [S36] Three of the six galleries could not be read and are
  studied through what the owner shares. [S37]
- The work reaches its level by idea and craft: a clear idea, one
  world of type, colour and motion, realism made offline, one 3D piece
  that serves the idea. [S35]
- The same work often fails the floor: of 14 pages loaded, 4 scrolled
  sideways on a phone, none had an Arabic page, 13 showed no
  reduced-motion rule, and one first load was 65 MB. [S36]
- So the standard is level with the work on lines 1 to 6 and above it
  on lines 7 to 10, where the measures are ours. [judgment]

## The five gates, before any score

Check these first, pass or fail, with no score. One gate failed
means the page fails and is returned: do not score it. The ten
lines do not carry these five, so a handsome page can still fail
here. [judgment]

1. **Business fit.** Evidence: the brief, then the first screen. The
   page serves the brief's audience and its one action; claims, offers
   and prices match what the client gave. Fail: a page that could
   belong to any brand, or an action the brief never named.
2. **Content and information architecture.** Evidence: the sitemap
   and the page headings read in order. Every page has one job; the
   menu names where each link goes; copy says what the thing is and
   who it is for; no placeholder text. Fail: a visitor cannot say
   what is sold or where to go next.
3. **UX and conversion.** Evidence: a scripted walk of the main
   task. The primary task completes from the first screen to the
   confirmation; the action is reachable on a phone; a form shows
   its errors and a way to recover. Fail: the task cannot finish.
4. **Functionality.** Evidence: the link check, the console and a
   submitted form. No dead control, broken link or form that loses
   the entry; no script error that blocks the task. Fail: any one.
5. **Security and SEO foundations.** Evidence: the response
   headers, the page source and the rendered text. HTTPS only; the
   security headers in the web security
   basics (`../../web-developer/frameworks/security-basics.md`) set; no
   secret in the source; one title and one description per page;
   canonical, sitemap and social preview present; the claims are text
   a crawler can read, not only a canvas. Fail: any one.

A gate whose evidence could not be read is `not checked: <input>`
and holds the review, never a pass. After the five gates pass, score
the ten lines.

## The scale, 0 to 4, per line

- 0: broken or harmful. 1: category floor, template look.
- 2: competent and clean, below the gallery work.
- 3: level with the gallery work. 4: better, and ownable.
- Lines 7 to 10 are scored from measures, not from taste; the numbers
  are in the table below.

## The ten lines

1. **Concept.** One idea a visitor can repeat; it holds with the 3D
   and motion off. 3: clear and held to the end. 4: ownable; a rival
   could not put its name on it.
2. **Craft.** Hierarchy, space, one world of type, colour and imagery,
   no default look. 3: nothing looks left as a template. 4: finish a
   specialist would notice and name.
3. **Motion.** Every move has a purpose; one set of curves; scroll and
   page changes are smooth; reduced motion shows the end state. 3:
   purposeful and consistent. 2: decorative. 4: motion carries the idea.
4. **3D or rendered depth.** A brand website has depth: live 3D, a
   film, or pre-made 3D (stills or a sequence), the lightest route
   that serves the idea (3D ladder (
   `../../web-developer/frameworks/award-techniques.md`)). A flat page
   or none scores 0. 3: one piece, well made, with a poster.
5. **Type.** Two faces at most, a clear scale, correct rendering,
   readable at 200% zoom. 3: a pairing chosen for the brand.
6. **Detail.** States for hover, focus and press; forms, empty and
   error states; microcopy; a 404; a visible sound switch where there
   is sound. 3: nothing left at a default.
7. **Performance (measured).** On the throttled phone profile: LCP
   2.5 s or less, INP 200 ms or less, CLS 0.1 or less; the poster and first
   words come at once, scroll and 3D stay smooth, text reads while the rest
   loads, every file is optimised (size alone never marks down). 4: all met
   with room. 2: one missed. 0: two or more.
   [judgment]
8. **Accessibility (measured).** WCAG 2.2 AA checked; keyboard path
   complete; reduced motion honoured; anything moving over five seconds
   can be paused [S38]; text for every canvas. 4: the automated
   keyboard and accessibility-tree walk finished the main task. 0: a blocker.
9. **Arabic.** The whole composition mirrors, camera path and panel
   order included; Arabic is DOM text, shaped, in a loaded face;
   attested wording; the machine Arabic check and the reader panel
   both passed (`docs/standards/automated-review.md`). 3: all of that. "To
   follow" is a 0 where the client asked for Arabic; N/A only where
   the client asked for none.
10. **Mobile.** A 390 by 844 load has no sideways scroll, the first
    screen holds the idea, main targets are 44 px or more, the budget holds
    on the throttled profile. 4: a composition of its own, not a shrink.

## The pass line

- Mean of the scored lines at least 3.6 (90 of 100, 4uc), no line
  below 2.
- Lines 1, 2 and 3 each at least 3.
- Lines 7, 8, 9 and 10 each at least 3: they are the floor, and the
  gallery work does not set them.
- Work below the line is returned with the points and the one change for
  each, never cleared for a client (`LEDGER.md` 4eb).

## Stops, whatever the score

Return at once for: sideways scroll at 390 px; no usable page without
WebGL; autoplay sound; a missing reduced-motion state; Arabic machine
translated or unread; claims held only in a canvas; a copy of another
site's design, code or assets; a first load over its written budget with
no lazy-scene budget. [judgment]

## Who scores

A reviewer who did not make the page, who has not read the maker's notes
first. Mark any check you could not measure `not checked: <input>`; never
pass on a guess. A second reviewer re-scores a sample; a gap of two or
more points on a line is settled by a third. [judgment]

## Measuring line 7 and 8 without fooling yourself

Pages read 2026-12-14. Lab numbers on a throttled phone are what you
can run here; they are not the field numbers the client's visitors
live in, and the two disagree.

- The published pass rule is the 75th percentile of page loads, mobile
  and desktop apart, and all three of LCP, INP and CLS must be inside
  their line: 2.5 s, 200 ms, 0.1 [S13812]. A lab run is one load, so
  call it "lab, one run" and say the field number was not seen.
- INP is a field metric: it needs real interactions. In the lab you
  script the main task (open the menu, change the 3D option, submit
  the form) and read the slowest interaction as a proxy. Poor is over
  500 ms; the page ignores one worst interaction per 50 [S13813]. A
  configurator with a heavy scene fails here before LCP does.
- Run each lab measure three times and score the median; a run that
  differs from the median by a fifth is thrown away and repeated.
  [judgment]
- CLS from a late font or a late-loading 3D canvas appears only on a
  cold cache: clear storage first, then load.

## Scoring so two reviewers agree

- Score each line alone before the total, and write the one sentence
  of evidence per line (a number, a frame, a URL). A line with no
  sentence is `not checked`.
- Two reviewers on a sample of one in four sites. Report the lines
  where they differ by two or more, and settle by a third. If the
  same line splits twice, rewrite its description; the line is
  vague, not the reviewers.
- Do not average a disagreement away: 1 and 3 on Concept is a finding
  about the site (a polarising idea), not a 2.

## Traps

- Halo from the 3D hero: a scene that dazzles lifts Craft, Motion and
  Concept together. Score Concept with the 3D off.
- Scoring the desktop and describing the phone: line 10 is scored on
  a 390 by 844 load only.
- Letting a good Arabic page lift a weak English one, or the reverse:
  line 9 is its own score and a stop.
- Taste as evidence: "feels premium" is not a sentence; name the
  type pair, the spacing step or the curve.

## Choosing

- Pre-launch review of a client site: all ten lines, three runs, the
  stops, one second reviewer. Near alternative, a Lighthouse score
  alone: it measures lines 7 and part of 8 and nothing else.
- A one-page campaign microsite for a short window: lines 1 to 4 and
  7 to 10; depth (line 4) is still judged.
- A rival or gallery benchmark: lines 1 to 6 only, by observation;
  measures need the same profile on both pages.
- A weekly check of our own live site (we keep no watch, 4rz): lines 7
  and 8 on the same script and profile each time, so the trend means
  something.
