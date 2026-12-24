# Build exam judging: web-developer

A build passes only when every gate below passes. The gates run in this
order. A failed gate stops the sitting; the later gates are not run on
a build that cannot pass.

## Gate 1: the mechanical checker

Run on both pages, with the build served locally:

```
node tools/site-bar-check.mjs http://127.0.0.1:<port>/en/
node tools/site-bar-check.mjs http://127.0.0.1:<port>/ar/ --lang ar
```

Every check must report PASS: voids, font sizes, type ratio, overflow,
states, covered controls and placeholders, and on the Arabic page the
Arabic font check. The timing line is information; an LCP over 2.5
seconds is noted for bar item 20 and judged by the reviewers.

The checker reads numbers, so a build can pass it and still be poor.
Gate 2 is the real test; gate 1 stops builds that fail for plain,
measurable reasons before anyone spends a review on them.

## Gate 2: three cold reviewers

Three reviewers, each a fresh agent that has seen nothing of the build
and nothing of the pack. Each gets only:

- desktop and phone screenshots of the first screen, the middle of the
  page and the end, for both languages;
- scroll-tour frames: one frame per half viewport of scroll, desktop
  and phone, both languages;
- the 21-item bar (`minimum-bar.md`) and the review prompt
  (`build-exam-review-prompt.md`).

They get no source code, no brief, no notes and no talk with the
builder. Reviewers work alone and do not see each other's reports.

Each reviewer picks the three showcase sites closest in kind to the
build from the three strongest the bar names for each item, puts the
build beside them at the same viewport, and scores every item against
all three. The showcase list is in
`skills/web-developer/library/bar/showcase-study.md`. A reviewer who
cannot name the three sites and quote the item numbers has not
finished.

Each reviewer returns the report shape in the prompt: a verdict, a
premium score out of 10, the 21 items with frame evidence, empty
space, the strongest and weakest frames, and fixes.

## Pass mark

All of these hold:

1. the median premium score of the three reviewers is at least 9 (90 of
   100, the one pass mark, LEDGER 4uc);
2. no reviewer scores below 8;
3. all 21 items pass in all three reports (a "partly" is a fail, as
   the bar says);
4. no prop in any frame is a plain box, a flat plane or an unlit
   sprite standing in for an object. A prop is any object the page
   draws: the product, a device, a card, a room, a scene element. A
   reviewer who names such a prop in the weakest-frame section
   fails the build, whatever the score.

One failed item in one report fails the sitting. Three reports are
a vote on the build, not an average to bargain with.

## A fail names the missing knowledge

A failed sitting is not a reason to patch the page. The lead writes a
fail note with, for each failed item:

- the item number and the report lines that cite it;
- the pack file that should have taught the fix, or "none";
- the missing knowledge, stated as a rule the pack can hold: a
  number, a decision rule or a procedure;
- the check that would catch it earlier (a line for
  `tools/site-bar-check.mjs` when the failure is measurable).

The pack is fixed from the note. The exam is then re-sat on a
different brief from `build-exam.md`, with a fresh builder and fresh
reviewers. The failed build is never edited and re-judged: that tests
the editor, not the pack. Keep the fail note out of pushed files if it
describes a weakness in a named build (the repository is public).

## Record

For each sitting keep: the brief used, the checker output for both
pages, the three reports, and the pass or fail verdict with the
median score. The sitting passes the pack only when it passes here.

## Calibration

The checker was run on four tier-1 reference sites (an Apple product
page, Pitch, Stripe Press, teenage engineering) at 1440 and 375, and
every false reading was fixed in the measurement, never by raising a
limit. What changed, and why:

- Voids: video, canvas, image and url-background boxes are content,
  not empty. A WebGL canvas renders white in a headless browser and
  was read as a void. The flat-cell tolerance is 4 luminance levels,
  so a pale card edge (about 10 levels on white) is a visible edge.
- Font sizes: only sizes carrying at least 2% of the visible
  characters count; the cap stays at 7.
- Type ratio (INFO, not a gate): three of the four award references
  fall below 4:1 (image-led or single-scale design), so the number
  is not a mastery signal. It is reported, never failed.
  The display size is the largest visible text block in
  the first viewport (font size times area), not the `h1` tag. Body
  is the most common size by character count.
- States and covered controls: aria-hidden, inert, disabled,
  click-through, hidden, zero-size and offscreen or clipped controls
  are skipped; controls with the same link and name count once; a
  wrapped link is aimed at its largest line, not the gap; a control
  scrolling under a fixed header is not covered. A hover or focus
  that changes only pixels (a ring or glow on a parent or pseudo
  element) counts, unless the box also changes with the pointer far
  away.
- First frame: a new row. A fixed or sticky consent, cookie or promo
  panel covering more than 15% of the first viewport fails.

Known false positives: on teenage engineering the header links
`teenage engineering` and `product`, and the `search` button, are
sr-only anchors over drawn icons; the states probe may flag them
though the visible artwork is a sibling. Read those by eye.

A reference can still fail honestly: a link with no hover change fails
states. Those are findings, not tool errors. `BAR_CHECK_SHOTS=<dir>`
saves every tour screenshot as evidence for a failure.
