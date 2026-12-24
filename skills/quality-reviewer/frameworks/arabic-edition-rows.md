# The Arabic edition of a page: rows the reviewer reads

Read with the [website standard](website-standard.md) (line 9) when a
site has an Arabic edition, or an app, a banner or a form does.
The words and the shaping go to the machine Arabic check and the
reader panel (`docs/standards/automated-review.md`); this file is the
structure. Verified: 2026-12-11.

## Rows

1. **Language and direction.** The page's `lang` is `ar` (or the
   regional tag the brief names) and its root carries `dir="rtl"`.
   An Arabic page with `lang="en"` is read by assistive tools as
   English and takes English hyphenation and fonts. The base
   direction is set in the markup, not by styling, and spacing uses
   start and end, not left and right [S52]. Read from the rendered
   page's source.
2. **Mirrored composition.** The grid, navigation order, image
   side, progress and carousel direction follow reading order from the
   right. A layout that is only text-aligned right is not mirrored.
3. **Icons.** Mirror an icon when its direction means "forward, back,
   next or open in reading order" (back arrows, list chevrons,
   steps, a send arrow). Leave unmirrored an icon of a real object (a
   handset, a clock, a magnifier) or a control whose direction is
   fixed by the medium (a time line that runs left to right). Where
   the brand sheet is silent, the designer states the rule and the
   review checks every icon against it. A phone icon mirrored, or a
   "next" arrow left pointing the wrong way, is a row, with the
   place named.
4. **Mixed text.** Latin names, numbers and phone numbers inside Arabic
   keep their own order; punctuation sits on the correct side; a
   phone number matches the approved sheet
   ([contact points](../playbooks/check-contact-points.md)).
5. **Type.** Arabic is DOM text in a loaded face, not an image; no
   stretching, no tatweel to fit a button
   ([letterforms](arabic-letterforms.md)); line height gives the
   tails room.
6. **Overlays.** A cookie or consent banner, a chat bubble and a
   sticky bar are measured, not described: on the phone profile
   (390 by 844), the height in px and the share of the screen.
   A banner that covers 40 per cent of the first screen (about 338
   px of 844) hides the idea; the row is a layout fault, owner the
   designer, one change: a size that leaves the first screen's idea
   visible while the choice stays as easy to refuse as to accept. The
   cookie rules themselves are the compliance pack's
   ([cookies](../../compliance/cookies-and-tracking.md)).
7. **Video and weight.** A hero video that autoplays at 11 MB against
   a hero of 1 MB, and a first view over its 3 MB budget, are rows on
   line 7 of the standard, with the budgets stated. No ceiling applies
   to the whole page.

## Failure modes
- Clearing the Arabic page on the English page's score.
- Mirroring every icon, or none.
- Describing a banner as "a bit large" with no px.

## Read today (2026-12-14)

The W3C internationalisation guide says: if the document runs right
to left, put `dir="rtl"` on the `html` tag; below it use `dir` on
structural elements only where the base direction must change; never
use CSS to set the base direction; use logical start and end in
margins, padding and alignment; avoid `left` and `right` attribute
values; set `dir="auto"` on forms and inserted text so run-time input
finds its own direction [S15615]. Row 1 and row 4 stand on that.

## Choosing

- Page source `dir` missing, CSS sets direction only: row 1 fails;
  one change: `dir` on the root.
- Layout only right-aligned, not mirrored: row 2 fails; owner the
  designer.
- Icon mirroring: mirror direction icons (back, next, send); leave
  object icons (handset, clock); where the brand sheet is silent the
  designer states the rule first.
- Form takes names in both scripts: `dir="auto"` on inputs; test
  with a Latin name and an Arabic name.
- Overlay over 40 per cent of the phone's first screen: layout fault
  with the px named.

## Traps

- Judging by the English edition's score.
- Reviewing the Arabic edition from a screenshot only: read the
  source for `lang` and `dir`.
- Arabic text in an image: a fault of row 5 whatever it looks like.
