# Buttons and form controls

Use when designing or reviewing buttons, inputs, selects, toggles and
their states on a site or app.

Map: buttons from "Buttons"; inputs from "Inputs"; choice controls from
"Choice"; states from "States"; upload, copy, filter, tabs, compare
slider and tooltip from "Components and feedback"; code from "Build".

Verified: 2026-12-14. Read today: GOV.UK button names ("Confirm and send",
"Accept and send") [S52] and text input [S54]; NN/g response limits 0.1, 1 and
10 s [S44]; WCAG non-text contrast 3:1 [S8];
file accept [S45304]; status and alert roles [S45305][S45306]; ARIA tabs
[S45307] and slider [S45308] patterns; Clipboard writeText [S45310].

## Buttons

- One primary button per view; one clear action, in verb plus object
  ("Book a visit", "Confirm and send"). GOV.UK names buttons by the
  action, for example "Confirm and send" and "Accept and send" where
  legal content must be agreed [S52].
- Sizes: 44 px high minimum, 48 px default on phones, 40 px compact on a
  fine pointer; inline padding 16 to 24 px; radius 8 to 12 px (see
  [radii](icons-shadows-radii-borders.md)).
- Label: 16 px, weight 500 to 600, no capitals for Arabic; Latin sentence
  case, not all capitals.
- Hierarchy: primary (filled), secondary (outline, 1 to 2 px border at
  3:1 [S8]), tertiary (text with an underline or icon). Never two filled
  buttons side by side.
- Width: hug the label on desktop; full width on phones in forms and
  bars.
- Icon-only buttons need an accessible name and a 44 px target.
- Loading: keep the width, replace the label with a spinner and
  "Sending" text, set `aria-disabled` or `disabled`, and block a second
  press. After 1 second feedback must show [S44].
- Disabled: 45 per cent opacity is the usual shorthand; but explain why in
  text near it, because a disabled button gives no reason. [judgment]

## Inputs

- Height 48 px, font 16 px, padding 12 px inline, radius 6 to 8 px,
  border 1 px at 3:1 against the page [S8]. Focus ring in the focus
  section of [colour roles](colour-roles-dark-focus.md).
- Label above, hint below the label, error below the field; links
  between them by `for`, `aria-describedby` [S54].
- States: default, hover (fine pointer), focus, filled, disabled,
  read-only, error, success. Success is optional; error is not.
- Textarea: min 3 lines; auto-grow to 8; counter only when a limit exists.
- Password: show or hide toggle, 44 px.
- Search: a labelled field with a submit button; 48 px.
- Phone, OTP, amounts: see [forms on phones](
  ../phone/forms-and-keyboards.md).

## Choice

- Radio: 2 to 7 options, all visible; checkbox: independent yes or no;
  select: more than 7; toggle switch: instant effect only, never a form
  field that needs Save.
- Target: the label and the control together form the 44 px target; the
  circle is 20 to 24 px.
- Chips and segmented controls: 36 to 44 px high; the selected one has
  a second cue besides colour (check icon or weight) [S8]. On websites
  the web developer's never list, items D3 and D4, bans pill buttons,
  pill filter bars and segmented controls, and the never list wins
  there; keep these for apps and admin screens.

## States

Every control has ten states to draw: default, hover, focus, active
(pressed), disabled, loading, error, success, selected, read-only.
Active press: scale 0.98 or a 4 per cent darker fill, 100 to 150 ms
[judgment]. Respect reduced motion by removing transforms [S69].

## Components and feedback

- Date and time: native `input type="date"`, or a picker that takes
  Arabic digits, RTL and the keyboard; show the format as a hint.
- File upload: a labelled button plus a drop area (the drop is never the
  only route). Show accepted types and the size limit before choosing;
  `accept` only hints, so validate on the server [S45304]. One error and
  one remove button per file; progress as text in a `role="status"`
  region [S45305].
- Copy to clipboard: a button that calls `navigator.clipboard.writeText`
  on a user press (secure context only) [S45310]. Change the label to
  "Copied" for about 2 s and announce it in a polite live region
  [S45305]; on failure say "Press Ctrl+C" and select the text. [judgment]
- Filter and sort: a change reflows the list in about 200 ms with no
  jump of the focused item; state the result count in a live region; keep
  the choice in the URL so back works. [judgment]
- Tabs: arrow keys move between tabs, and with a light panel they may
  activate on focus; otherwise Enter or Space activates [S45307]. Slide
  the indicator by transform in 150 to 200 ms; panels cross-fade or swap,
  never slide the whole page. [judgment]
- Before and after slider: `role="slider"`, Left and Right Arrow move
  one step, Home and End jump to the ends [S45308]; a value text such as
  "40 per cent revealed"; the two images keep their alt text; tell the
  visitor the images are real, or label them illustrative.
- Tooltip: opens on focus and hover, Escape closes it; never the only
  home of an instruction. Alert: `role="alert"` for errors needing
  attention now, `role="status"` for notes; alerts never auto-dismiss
  [S45306][S45305].
- Switch: the state change takes 120 to 150 ms on transform and colour;
  the target does not move or resize while pressed. [judgment]
- Related content as components: 3 links, each with a title and one
  line saying where it leads; chosen by topic, never an automatic feed.

## Build

Built and run (Chromium, light and dark, reduced motion, keyboard):

```css
.btn { min-block-size: 44px; padding-inline: 20px; border-radius: 12px;
  font: 600 16px/1 system-ui; border: 1px solid transparent;
  background: var(--accent); color: #fff;
  transition: background-color 120ms ease-out, transform 120ms ease-out; }
.btn:active { transform: scale(.98); }
.btn:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .btn { transition: none; } }
```

Results: the button measured 44 px high; Tab gave a 3 px solid outline
in both colour schemes; the transition was off under reduced motion; the
console was clean.

## Choosing

Pick by the brief. [judgment]

- Filled primary plus outline secondary: fits any page with one main
  action and one alternative. Does not fit a page with three equal
  actions; make one primary and move the rest to links.
- Full-width button on a phone: fits forms and sticky bars. Does not
  fit a button inside running text, where it breaks the line.
- Label-above fields: fit phones and Arabic, since labels and values
  align at the start edge. Placeholder-only labels never fit: they
  vanish on typing. Floating labels fit only a short, dense form.
- One long form against steps: one column up to about 7 fields; steps
  from 8, with progress shown (see [flows](
  ../experience/architecture-and-flows.md)).
- Inline validation (on leaving a field) against on submit: inline fits
  email, phone and format-bound fields; on submit fits short forms
  where early errors annoy.
- Select, radios or segmented control: radios for 2 to 5 options all
  visible; a select past about 7; a segmented control for 2 to 3 modes
  that change a view, not data.

Traps: a disabled button with no reason; a submit that shows no state
in the first second; a phone field that rejects spaces or a plus sign.
