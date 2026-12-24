# Playbook: render and look at eight widths

**Trigger**: a page is built on staging and is about to be filtered
and handed on; or any change to layout, type or a hero on a page
already handed on.
**Inputs**: the staging address of each page in each language; the
material sheet and the idea in one sentence.
**Output**: eight pictures per page per language, with notes, linked
from the [`qa-report`](../templates/qa-report.md).

Verified: 2026-12-14; additions sourced 2026-12-16

## The widths

320, 375, 414, 768, 1024, 1280, 1440 and 1920 CSS px, and 390, which
the release check also runs. [judgment]
The same eight are used by the page checks in `packages/site-judge`,
so a finding here and a finding there name the same picture.

Why these: 320 is the reflow floor that accessibility rules test
against and the width of a zoomed phone [S10]; 375 and 414 are the
common small and large phones; 768 and 1024 are where two-column
layouts are born and usually break; 1280 is the small laptop where
most clients will open the link; 1440 is the width most designs are
drawn at; 1920 is where a page that was only drawn at 1440 falls
apart into a thin column or a stretched picture. [judgment]

Also look at 1024 by 768 landscape and 768 by 1024 portrait as tablets,
and a phone held in landscape (about 844 by 390). With a form open,
check the on-screen keyboard and the safe areas
([responsive layout](../frameworks/responsive-layout.md)). Emulated
runs only; never write that a real device was used. [judgment]

Breakpoints are still set where the content breaks, never at these
numbers ([responsive layout](../frameworks/responsive-layout.md)).
The eight are where you look, not where you switch.

## Steps

1. **Render.** Full-page pictures at each width, each order language,
   with fonts loaded and consent already answered, plus the first
   screen alone at each width. Use `site-judge slop` (it renders the
   eight widths unless `--no-widths`) where it is available; otherwise the
   pre-installed browser with a short
   script. Pictures go to a working folder outside the repository.
   Done when sixteen full-page pictures per page exist.
2. **Look at the first screen in all eight, side by side.** At each
   width, is the idea still on the screen: the headline dominant,
   the object or image whole, the action visible without scrolling?
   `the-great-harvest.md` holds its poster at 390; `estheet.md`
   recrops to a detail on the phone instead of shrinking the frame.
   Done when each of the eight has a yes or a note.
3. **Walk down each picture.** Look for what a script does not see:
   - a headline that breaks on a weak word, or one word alone on the
     last line;
   - a band that was half empty by design at 1440 and is merely
     empty at 1920, or crowded at 1024;
   - an image whose subject is cropped out;
   - the accent colour appearing on something that is not the
     action;
   - a section that has lost its job at this width and reads as
     filler;
   - the rhythm: do bands alternate with intent, as in
     `woodbase.md`, or has the page become one long same-sized
     stack?
4. **Look at Arabic separately.** Not as a mirror of English: its own
   line breaks, the calligraphic or emphasised word, numerals, the
   direction of arrows, sliders and progress, and the header order.
   Joined letters are never spaced or split. Done when the OCR
   read-back, the shaping check and the Arabic gate (4me) pass are
   all on file for the Arabic pictures.
5. **Check the two things that must be measured.** Sideways scroll at
   any width, and text clipped or overlapped by its box. Both are
   never-ship. Done when each width reads zero overflow.
6. **Fix the cause, then render all eight again.** A fix at 768 often
   breaks 1024. Use fluid sizes (`clamp()`), container queries and
   logical properties before adding a breakpoint. Done when a full
   second set exists after the last change.
7. **Test each rule per row and per breakpoint, and read the code
   order, not the prose.** A spec or style note often says "three
   columns from 1024, two from 768, one below". Turn each row into
   its own check: the width, the computed value (read in the
   browser, not assumed) and the picture. Then read the stylesheet
   top to bottom: with equal weight the later rule wins, whatever
   order the prose lists them. Order `min-width` queries smallest
   first and `max-width` queries largest first, and keep one kind
   in a file. Done when every row of every rule table has a computed
   value at its width and at the width just either side of it.
   - Worked case: the note lists 1024 (three columns) before 768
     (two columns), and the code copies that order with both as
     `min-width`. At 1280 the 768 rule comes later and wins: two
     columns, though the note says three. The 1280 picture showed
     it; the computed `grid-template-columns` confirmed it; moving
     the 768 block above the 1024 block fixed it, and all eight
     were rendered again. [judgment]
8. **Hand the pictures on.** The quality reviewer judges these
   pictures in a fresh context, never the maker's notes on them.

## Decision points

- **A layout cannot hold at one width.** Change the layout at that
  width (stack, reorder, recrop); never shrink type below 16 px body
  or hide content that the desktop shows. [judgment]
- **The hero object does not fit a phone.** Recrop or replace it with
  its poster detail; do not scale it to a thumbnail.
- **1920 looks thin.** Let the ground and the frame grow and cap the
  text measure at about 75 characters; do not stretch the type.
  [judgment]
- **A 3D scene or film is too heavy for the small widths.** Serve the
  poster there ([fallbacks](../frameworks/scene-fallbacks-and-rtl.md)).

## Choosing

- **Eight widths, every order language** (this playbook): any page a client
  pays to promote, a configurator, a scroll story, a rebuilt home page.
  Does not fit an internal page nobody reaches from search or ads.
- **Three widths (375, 768, 1280)**: a small change to a handed-on page
  whose layout did not move, such as a copy edit. Near alternative:
  full set; too slow for a one-line fix. Say in the report that only
  three were looked at.
- **Real device check**: needed when touch, viewport units or the
  toolbar decide the design (a full-height hero, a fixed bar). The
  agent has none; write UNVERIFIED on those items instead of
  passing them from an emulated run.
- **Script scan only**: never for sign-off; it finds overflow and
  clipping, not a design that weakened at 1024.
- Decide by what changed: layout or type changed means all eight; copy
  only means three. [judgment]

## Quality gate

Two full sets of pictures exist (before and after fixes), zero
overflow at every width in every order language (5bf), and each first screen
still says the idea. Anything not looked at is written UNVERIFIED in
the `qa-report`, never passed.

## Failure modes

- Resizing one browser window by hand. Scrollbars, loaded state and
  consent differ each time; the pictures are not comparable.
- Looking at 390 and 1440 only. The breaks live at 768 to 1280.
- Trusting the scan. A page can have zero overflow and still be a
  different, worse design at 1024.
- Checking English at eight widths and Arabic at one.
- Pictures committed to the repository without being asked. They stay
  out of git, with one exception: when the brief asks, review pictures
  may be committed under `docs/<project>/screens/`, kept small: cropped
  to the first screen, PNG, under about 150 KB each. Anything else
  stays out.

## Effort

Twenty to forty minutes per page for two languages, including one
round of fixes. [judgment]
