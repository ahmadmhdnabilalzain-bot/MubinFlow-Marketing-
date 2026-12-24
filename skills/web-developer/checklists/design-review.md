# Design review checklist

Run on rendered work only: a hero, a staging page, or a design from
the `graphic-designer` or a client's designer. It filters
what exists; it is never read before an idea exists. Each item
passes or fails on evidence written beside it. The reasons behind
the items are in
[never ship, may bend](../frameworks/never-ship-may-bend.md).

Map: for the idea and the never list, read from "The idea"; for the
six-dimension gate and the originality test, from "Six dimensions";
for what the quality reviewer scores you on, from "The score you
build to"; for bends and feedback, from "Bends".

## The idea (judge this first)

- [ ] The idea is written in one sentence, and a fresh agent shown
      only the pictures said it back. Evidence: the cold review
      ([hero first](../playbooks/hero-first.md)).
- [ ] The default for this category is written down and the page is
      not it. Evidence: the struck default and the reason for moving.
- [ ] Every material is traced to the client's product, place or
      buyer. Evidence: the
      [material sheet](../frameworks/style-materials.md).
- [ ] The still version (motion off, scene blocked) says the idea.

## Six dimensions (a gate: failing any one fails the page)

Each carries evidence beside it; strong in one never offsets weak in
another. Beautiful but unusable, fast but generic, animated but
inaccessible, sophisticated but ineffective: all fail. [judgment]

- [ ] Strategic: the page solves this business's problem for a named
      audience and one measurable action.
- [ ] Creative: an original, coherent concept; not a recycled template.
- [ ] Experience: clear, credible, accessible, quick to use.
- [ ] Motion: purposeful, restrained, responsive, with a still version.
- [ ] Engineering: robust, secure, responsive, maintainable.
- [ ] Operational: tested, deployable, measured, easy to update.

## The ten-question originality test

Answer each in a line; a "yes" on 1 or a "no" on 2 sends the page back to
creative direction before any decoration is added. [judgment]

1. Could this visual system belong to five unrelated businesses?
2. Is the brand's personality clear with the logo covered?
3. Is the hero about the actual product or service?
4. Does the composition carry one visual idea?
5. Are the type, colour and imagery each justified?
6. Is there one ownable visual or interaction detail?
7. Does the section order follow the visitor's questions?
8. Is each animation tied to content or an action?
9. Does each section have its own rhythm yet one coherent system?
10. Is the page memorable for craft, not for clutter?

## The score you build to

The quality reviewer scores the finished site on its website sheet:
ten lines, each 0 to 4: concept, craft, motion, 3D or depth (N/A only
for policy, form and buying pages), type, detail, performance, accessibility,
Arabic (N/A only if none was asked) and mobile. Pass line (4uc): a mean of 3.6,
no line under 2, lines 1 to 3 each 3 or more, lines 7 to 10 each 3 or more.
Every 0, 1 and 4 needs one line of evidence; performance lines carry the number
measured. A reviewer who did not make the page scores it.

Stops that return the page whatever the score: sideways scroll at
390 px, no usable page without WebGL, autoplay sound, no reduced-
motion state, machine-translated or unread Arabic, claims held only
in a canvas, a copy of another site. Size alone never fails a page (5bb).

Five pass or fail gates come before any score; one failed returns
the page unscored, so build to them:
- [ ] Business fit: the page does what the brief asked, for its buyer.
- [ ] Content and structure: every page has a job; navigation and
      labels use the visitor's words; nothing invented.
- [ ] UX and conversion: the main action is reachable on a phone;
      forms show errors, success and recovery.
- [ ] Functionality: no dead link, form or control.
- [ ] Security and search foundations: HTTPS only, HTTP redirects to
      it, no mixed content, security headers in the response; no
      secret in code or the page;
      canonical, sitemap, title, description and social preview set.

## The never list (any failure stops the hand-off)

- [ ] Every item of the [never list](anti-patterns.md) and [part 2](
      anti-patterns-2.md) is marked pass or fail, with the frame or
      measurement beside it. This file carries no copy of the items.
- [ ] The reviewer opened the closest atlas reference at the same
      viewport and judged the work beside it (I3).
- [ ] Pictures at every width of the list (320, 390, 768, 1024, 1440, 1920 px
  and a phone held sideways) in each order language: zero sideways scroll, no
  clipped text, headline and action in the first paint with the scene and film
  blocked ([every width of the list](../playbooks/eight-widths.md)).
- [ ] A test lead arrived; Arabic passed the automated checks.

## Bends (each needs its reason on file)

- [ ] Every departure from a default in the may-bend list is
      recorded with a reason that names this client.
- [ ] There are fewer than three bends, or the idea was re-examined.

## Feedback to the author

- [ ] Each finding states where, what, why and the fix.
- [ ] What works is named, with why, so it survives the fixes.
- [ ] No more than two review rounds (a premium review loop runs
      three); decisions logged with the date.

## Choosing

- **Design review, or pre-handoff**: this one on rendered design work
  from the graphic-designer or a client's designer; the
  [pre-handoff checklist](pre-handoff.md) on a build.
- **Idea first, then the never list**: if the idea fails, do not
  polish the rest.
- **Cold reviewer, or self-review**: a fresh reviewer seat the flow
  assigns (4qp), shown only the pictures for the idea test;
  self-review is not a cold read.
- **Does not fit**: exploring directions. Use it only on what exists.
