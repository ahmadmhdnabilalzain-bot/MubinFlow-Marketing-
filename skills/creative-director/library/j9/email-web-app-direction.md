# Email, web and app creative direction

Email and app screens: advice only: not a service we sell. The web
method applies to the websites we build.

Verified: 2026-12-14

Read when the work lives in an inbox, a site or an app screen. The
build is the web developer's and the Conversion Specialist's; this file is
what the director must see.

## What a top practitioner holds

These are reading surfaces, not canvases. The audience reads a
subject line in under a second, a screen in a thumb scroll, a label
in a glance.

## Method 1: email

- Rule: the subject and preview text are the creative; write both
  first. The body has one job and one button.
- Feature support varies by client, so check the Can I email feature
  list for each CSS feature before design (for instance
  `prefers-color-scheme`, `animation`, `@font-face`) [S8504].
- Starting point: single column about 600 px wide [judgment]; text that
  survives images off; a live-text button, not an image.
- Arabic: set `dir="rtl"` on the container, mirror the layout, and
  test in Arabic with real names (see
  [arabic-web-typography](../../../uae-market/arabic-web-typography.md)).
- Trap: dark mode inverting a dark-on-transparent logo; supply a
  version with a light edge.

## Method 2: web

- Rule: above the fold must say what, for whom, and what to do next
  within 5 seconds [judgment]. One primary action per screen.
- Starting point: design phone first (most UAE browsing is on phones
  [judgment]); check at 320, 390, 768, 1024, 1440 and 1920 px, and on a phone
  held sideways.
- Moving elements: provide pause and stop if over 5 seconds [S8501]
  and nothing flashing over three per second [S8502].
- Hand-off: the director signs the design system (type scale, colours,
  spacing) and the states (hover, focus, error, empty).

## Method 3: app and in-app screens

- Rule: every screen has a title, a primary action, an empty state and
  an error state. A director checks the empty state first: it is the
  first screen new users see.
- Starting point: anything tapped on a phone is 44 by 44 px or more, 48 for
  the main action.
- Trap: marketing gloss on a utility screen; the person is mid-task.

## Method 4: Arabic and Latin together

- Mirror layouts; do not mirror logos or numerals; keep the digit
  family consistent; test names with Latin inside Arabic lines.

## Choosing

| Brief | Fit | Not this, because |
|-------|-----|-------------------|
| Promotion | Short email, one offer | Long newsletter |
| Brand story | Web long-form page | Email body |
| Retention | In-app message | Cold email |
| Launch | Email plus page | App update only |

## Worked example

Sadaf Motors service reminder: subject "Your car is due for a service"
(34 characters, in Arabic and English versions); preview text gives the
date; button "Book" is live text. Arabic version `dir="rtl"`, tested in
light and dark. Gate: renders with images off; the button reads.
