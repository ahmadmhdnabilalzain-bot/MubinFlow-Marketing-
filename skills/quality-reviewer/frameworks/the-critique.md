# The critique: the eye first, the meters second

Read before judging any finished piece a person will look at: a mark,
a page, a post, a card, a profile, a film. This is the order of a
review and the reason for the order. The steps are in
[critique rendered work](../playbooks/critique-rendered-work.md).

## Why the order matters

A piece can pass every measure and still be the one nobody remembers.
Our logo agent once lost to a plain model with no pack, and every
check it ran had passed (`LEDGER.md` 4et). Checks find faults; they
cannot find an absent idea. A reviewer who starts with the meters
anchors on them: a clean sheet reads as "good", and the larger
question is never asked. So the meters wait until the eye has given
its verdict in writing, and they may lower that verdict but never
raise it. [S42]

## What you look at, and what you do not

You judge what the audience will see: the rendered mark, the page in
a browser, the post at phone size, the exported film. You do not
read the maker's notes, rationale, route sheet, prompt or self-score
before your first verdict is written. Notes explain intent; the
audience gets no notes. A rationale also argues, and a reviewer who
has read "the curve stands for the dune" will see a dune.

You need three facts only, and they come from the brief, never from
the maker: the kind of piece, who it is for, and where it will be
seen.

**Fresh context.** The critique runs in a session that has not made,
edited or discussed the piece. If you have seen the maker's notes or
an earlier version, the first line of your record says
`degraded: <what was seen>`, and the operations manager decides
whether a fresh reviewer repeats it. A silent degraded critique is a
failed critique. [S42]

## Pass one: the design director's three questions

Answer in order, in plain sentences, before any tool runs.

1. **Does it stand beside the studied library for its kind?** Open
   the group's index in the library
   ([logos](../../taste/library/logos/index.md),
   [websites](../../taste/library/websites/index.md),
   [social](../../taste/library/social/index.md),
   [cards](../../taste/library/cards/index.md),
   [profiles](../../taste/library/profiles/index.md))
   and the two or three studies nearest the brief. Imagine the piece
   on the same shelf. Give the level from
   [the rubric](critique-rubric.md) and name the studied piece it
   sits nearest, by file.
2. **What is the idea?** Write it in one sentence from the piece
   alone, the way each study does under "The idea". If you cannot,
   or the sentence would fit any rival in the category, say "no
   idea found". That is a finding, not a gap in your reading.
3. **What is weakest?** One thing: the part that most holds the
   piece below the next level. Not a list. Six weaknesses named
   together are never mended; the one that matters gets lost.

Then name the default. Write what a model with no brief would have
made for this client ([defaults](../../taste/defaults.md) holds the list by
kind of work) and say how far the piece has moved from it, and
whether the move was made for a reason found in this client. A piece
that is the default, well finished, is level 3 at most.

## Pass two: the mechanical pass

Only now run the checks. Each answers a narrow question well.

- **Pages:** the slop checks and the eight-width render in
  `packages/site-judge` (320 to 1920 px): default font stacks,
  purple-to-blue gradients, centred heroes, three icon cards, glass
  panels, sideways scroll, clipped text. Each check names what it
  saw; quote that line.
- **Marks:** the size sheet, `testSheet` in `packages/vector-kit`:
  16, 24, 32 and 80 px, one colour, reversed, blurred, and on a
  shelf beside the field's marks. Then
  [the logo sheet](../checklists/logo-sheet.md).
- **Words and Arabic:** the machine Arabic check and the blind
  reader panel (`docs/standards/automated-review.md`). Say "checked
  by automated readers"; never say a person read it.
- **Copy:** [ai-tells](../../taste/ai-tells.md) is a negative criterion for
  every piece of copy, English and Arabic: headline, caption, button,
  alt text, voice script. A tell with no reason on file is a finding;
  several together cap the words at level 2.
- **Film, sound, generated pictures:** the checklists in the router.

## How the two passes combine

- A stop in pass two (a wrong Arabic word, a mark that closes at
  24 px, a page that scrolls sideways) is a `return` whatever the
  level in pass one.
- A clean pass two changes nothing in pass one. A level 3 piece with
  no faults is still level 3, and level 3 is returned when the brief
  asked for work that stands beside the library.
- When the passes disagree (the eye says strong, a slop check fires),
  look again at what the check saw. A centred hero is a tell when it
  is a habit and a choice when the idea needs it (`monet-100.md` in
  the websites group holds one scene, one title and one control,
  and that is the idea). Record the check, your reading and the reason.

## What a critique says

Level, nearest studied piece, the idea in one sentence, the one
weakest thing, the default it moved from, then the faults from pass
two, then one or two [named moves](named-moves.md). It mends nothing
([independence](independence.md)). It does not praise to soften: a
maker needs to know what to keep, so say what is strongest in one
line, and stop.

## Worked mini-example

A clinic landing page arrives. Pass one, before any tool: a centred
headline "Your skin, redefined", three icon cards, a smiling stock
face. Idea: none found; the sentence fits any clinic. Nearest
studied piece: the weak version described in `kohen-avocats.md`
(the trade's stock picture, no price, "contact us"). Level 2.
Weakest: nothing on the first screen says what the first visit
costs or who it is for. Pass two: slop checks fire on the centred
hero and the three cards; 4.6 to 1 contrast; no sideways scroll at
any width. The clean widths do not lift the level. Move: clarify
(the first step and its price on the first screen, as
`kohen-avocats.md` does), then bolder.

## Why the first look is guarded (read 2026-12-14)

- Evaluating the same design with several independent reviewers finds
  what one misses; the published method asks for three to five and
  has each judge alone before anyone compares notes [S13815]. The
  order of this file is the one-reviewer form of that rule: write the
  verdict before the meters are seen, so the verdict is not
  contaminated by them.
- When the verdict matters (a launch, an award entry), run the eye
  pass three times in fresh contexts, with the brief only. Compare
  the idea sentences. If the three sentences differ, the piece has
  no single idea; that is a finding the one-pass review cannot see.
- A rationale argues. Read after the verdict is written, it may only
  add a finding ("the notes promise a dune; the piece does not show
  one"), never remove one.

## What a senior catches that a checklist misses

- Absence: the missing price, the missing first step, the missing
  Arabic. A checklist tests what is present; ask what a visitor
  needs at this moment that is not on the screen.
- Fit between parts: each element passes, the set contradicts (a
  quiet line under a shouting image). Read the piece as one sound.
- The default that passed: a competent default scores clean on every
  meter. Ask what it would look like if a competitor put their name
  on it; if nothing changes, it is level 2 or 3.
- Order of reading: the first three seconds on a phone, then the
  last frame or the bottom of the page; most faults hide in the
  middle, but the verdict is made at the ends.
- Context of placement: the same card is fine in a pitch and wrong
  in a feed. Look at it where it will sit.

## Choosing

- A piece that will be seen once, by many (a feed post, a banner):
  pass one at phone size, one reviewer, the idea sentence and the
  weakest thing.
- A piece that will be kept (a logo, a site, a brand film): three
  fresh passes, compared; add the shelf test against the library.
- A piece with a hard brief and no taste question (a price table, a
  legal line): skip pass one; the checks are the review.
- A piece the maker explains at length: read it unexplained first;
  the longer the rationale, the more the piece needs it.
