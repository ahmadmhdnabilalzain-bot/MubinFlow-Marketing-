# WCAG 2.2 for the designer

Verified: 2026-12-14 (Understanding pages for 2.5.8, 1.4.10, 1.4.11,
1.4.12, 2.2.2 and 2.3.1 re-read today: [S19701] to [S19707]).

## When to use

Use on any layout a person will use on a screen: a page, a form, an
email, a banner, a PDF, an in-app part. `accessibility.md` holds the
base rules (contrast, alt text, pause, flashes, spacing); this file
adds the 2.2 additions, the design-side tests and what a designer
cannot settle alone. It is craft and hygiene. No file says an asset
"is compliant"; a conformance claim needs a full audit and is the client's to
make.

## What WCAG 2.2 added that a designer owns [S1]

All criteria below are in the W3C text of 5 October 2023, republished
12 December 2024 [S1].
- 2.4.11 Focus Not Obscured (Minimum), AA: a focused part is not
  entirely hidden by content you place (sticky headers, cookie bars,
  chat bubbles). Design sticky parts so they never cover the focus.
- 2.5.7 Dragging Movements, AA: anything done by dragging also works
  with a single tap or click (a slider needs plus and minus buttons; a
  carousel needs arrows, not swipe only).
- 2.5.8 Target Size (Minimum), AA: pointer targets of 24 x 24 CSS
  px, or spaced so a 24 px circle on each touches no other target
  [S19707]. 2.5.5 (AAA) asks 44 x 44 [S94]. Our line on a phone is 44, not
  the AA figure.
- 3.2.6 Consistent Help, A: contact or help in the same place across
  pages of a set [S1].
- 3.3.7 Redundant Entry, A: do not make people retype what they gave
  earlier in the same process [S1].
- 3.3.8 Accessible Authentication (Minimum), AA: no memory test or
  puzzle as the only way in; allow paste into password fields and
  password managers [S1]. Design a sign-in with a visible alternative
  (a code by message).

## The designer's tests, in order

1. Contrast: text 4.5:1 (3:1 at 24 px or 19 px bold and above);
   user-interface parts and graphics 3:1 [S1]. Measure on the real
   background, in both themes. Method in `colour.md`.
2. Colour alone: every state (error, selected, chart series, a
   link in body text) carries a second cue: icon, label, underline,
   pattern [S1]. Test by viewing the layout in greyscale; if two
   things merge, add a cue.
3. Size and reflow: zoom to 200 per cent and view at 320 px with no
   two-way scroll and no clipped text [S1]. Text spacing test
   (`accessibility.md` rule 7).
4. Targets: apply `responsive-layout.md`; check the spacing rule.
5. Focus: draw a visible focus style with 3:1 contrast against its
   neighbours; draw a 3 px outline with 2 px offset
   [judgment, based on 2.4.13 which is AAA]; draw it for every
   interactive part, not left to the browser's default on a dark card.
6. Reading order: the order in the file is the order read aloud. For
   a page, the content order in the markup follows the visual order;
   for a carousel or PDF, number the slides and keep text as live text
   [S1, 1.3.2]. In Arabic, reading starts on the right; a developer who
   mirrors with CSS only can leave the markup order wrong for
   assistive tools, so state the order in the spec.
7. Alt text: per image and per language (`accessibility.md`); decorative
   images get an empty alt; a chart gets the finding in text next to
   it.
8. Reduced motion: every animation has a still alternative. Ask the
   developer for the `prefers-reduced-motion` media query: under
   `reduce`, replace slides, zooms and parallax with a fade or a
   static state [S97]. Parallax and large moves trigger vestibular
   reactions [S96]. Motion from interaction can be turned off (2.3.3,
   AAA, used as the aim) [S96].
9. Pause: motion over five seconds, alongside other content, has a
   pause control (2.2.2, A) [S1]. No more than three flashes in any
   second (2.3.1) [S1].
10. Language: mark the language of each part (`lang="ar"` with
    `dir="rtl"` on Arabic blocks) so a screen reader uses the right
    voice; state this in the spec [S1, 3.1.2].
11. Status: errors and success messages are announced without
    moving focus (4.1.3, AA); a toast that disappears in three seconds
    is lost; give it a place and time [S1].

## What the designer cannot settle alone

- The keyboard path, the accessibility-tree walk and the phone run
  are automated checks (the accessibility walk and the throttled
  phone run in `docs/standards/automated-review.md`), run on the
  built page by the web-developer pack's audit. Say "not walked"
  when it has not run; never say a screen reader was used.
- Legal duty: UAE federal law on the rights of people of determination
  and emirate rules exist, but this pack found no UAE rule that fixes a
  WCAG level for private sites [unverified]. Do not state one. Ask
  `compliance` for any government client's duty (`sector-government.md`).

## Tools

- Colour and contrast: the pack's own method (`colour.md`) and any
  contrast checker; the agent computes the ratio from hex.
- Figma: plugins and variables for contrast and modes [S101]; the agent
  has no Figma; it writes the table the automated check reads.
- `site_look`: reports headings, links, forms and console errors of the
  live page; it does not walk the tree; the accessibility walk does.

## Worked example (Tharwa Advisory enquiry form)

Sticky amber bar with the label "Book a call" covers the focused field at
360; fix: bar becomes a non-sticky block after the form. Error state was
red text only; add an icon and the words "Phone number needs 9 digits"
in Arabic and English. The range slider for budget gets two buttons. The
Arabic block has `lang="ar"` and `dir="rtl"`; the order in the file
runs right to left by content. Contrast pairs recorded; the client's
own full audit is listed as open.

## Failure modes

- A sticky bar or chat bubble that hides the focused field.
- Swipe-only carousels.
- A focus ring the same green as the card.
- Success text that appears for two seconds with no announcement.
- Claiming "WCAG compliant" in a client deck. Say what was designed to.

## If results are bad, check first

Have `packages/task-visitor` complete the main task with the keyboard
only, then at 200 per cent zoom. The first place they stall is the first fix.

## Choosing

- Sticky header or cookie bar: design it so it cannot hide a focused
  element (2.4.11). Not a bar that always covers the bottom 80 px.
- A slider or sortable list: add buttons or arrows (2.5.7). Not
  drag-only.
- A sign-in: a code by message or a password manager route (3.3.8).
  Not a puzzle as the only path.
- Targets: 24 px is the AA floor [S15812]; design icon buttons to 44
  where room allows. Near alternative: spacing exception for dense
  tables; it costs a harder touch.
- Claim: never "compliant"; list the checks run and what a client's
  audit still has to cover.

## Traps

- Focus ring removed for looks; the replacement must meet 3:1
  [S15810].
- Forms that clear on error, making people retype (3.3.7).
- Help link on the home page but not on checkout (3.2.6).
