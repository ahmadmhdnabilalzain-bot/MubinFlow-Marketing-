# Modals, sheets and empty, loading and error states

Use when a flow interrupts the user, a screen has no data, content is
loading, or something fails.

Map: dialogs from "Dialogs"; empty from "Empty"; loading from
"Loading"; errors from "Errors"; toasts from "Feedback".

Verified: 2026-12-14. Read that day: NN/g modal dialogs [S39], skeleton screens
[S40], error guidelines (inline validation first) [S42], response limits
[S44]; MDN dialog (`showModal()`, `autofocus` on the first-use control) [S80].

## Dialogs

- A modal interrupts and demands an action; use it only for something
  that needs the user's attention now. Nonmodal panels do not block the
  page [S39].
- Default: avoid modals on page entry and for marketing messages.
  Prefer inline content, a sheet the user opens, or a nonmodal banner.
- Use the `<dialog>` element and open it with `showModal()`; opened by
  the `open` attribute it is not modal [S80]. Put `autofocus` on the
  element the user acts on first; the browser closes it on Escape and
  handles focus within it [S80].
- Size: 480 px wide for a form, 640 px for content; full width bottom
  sheet on phones with 16 px radius at the top and a 44 px close button.
- Content: a title that is a question or statement, one or two lines of
  text, buttons named by action ("Delete the booking", "Keep it"), the
  safe choice first for destructive actions.
- Lock the page scroll beneath and stop scroll chaining with
  `overscroll-behavior: contain` on the dialog [S82].
- Return focus to the control that opened it.

## Empty

- An empty screen with no explanation leaves users unsure whether the
  system works [S41].
- Write three lines: what this place holds, why it is empty now, the
  action to fill it ("No bookings yet. Book your first visit.").
- Search with no results: repeat the query, suggest a fix (check
  spelling, remove a filter), show popular items.
- First-use empty state may carry an illustration of at most 160 px;
  never a full-page graphic with no action.
- A genuinely empty filter result shows the active filters with a
  "Clear filters" button.

## Loading

- Under 0.1 s: no feedback needed. About 1 s: the user keeps their flow
  of thought. About 10 s: attention limit; show progress [S44].
- Under 1 second: show nothing, because a flash of a skeleton annoys.
  2 to 10 seconds: a skeleton for full pages, a spinner for one module
  [S40].
- Skeleton: shapes match the final layout (title bar, image block,
  text lines); pulse slowly (1.4 s [judgment]), and stop under reduced
  motion [S69]. Reserve the final size to avoid layout shift [S66].
- Over 10 s: a progress bar with an estimate, and a way to leave.
- Keep old content visible while refreshing; do not blank the screen.

Built and run: a skeleton shimmer animation (named `sh`) ran by
default and computed as `none` under reduced motion.

## Errors

- Say what happened, why if known, and what to do next, in plain words,
  without codes. "We could not save your booking. Check your connection
  and try again." [S42]
- Keep the user's input. Offer retry. Provide a second route (phone,
  WhatsApp) for a payment or booking failure.
- Page errors: 404 shows search and the main links; 500 says it is on
  our side and when to retry.
- Offline: show the cached content and a banner "You are offline".

## Feedback

- Confirm every action: toast for light actions (4 to 6 s, with undo for
  deletes, in `role="status"`), inline message for forms, a page for a
  completed booking with reference and next steps.
- Toast width: full width minus 16 px on phones, 360 px on desktop, at
  the bottom start edge, above any fixed bar.
- Never auto-dismiss an error or a message that carries an action.

## Choosing

- Modal dialog: fits a decision that blocks the flow (confirm, pay).
  Does not fit content to read or compare; use a page or a panel.
- Bottom sheet on phones: fits choices and short forms reached by
  thumb. Does not fit long forms; use a full screen.
- Toast against inline message: a toast fits a result that needs no
  action; an inline message fits an error beside its field, which
  must stay until fixed.
- Skeleton against spinner: a skeleton fits a known layout that takes
  over 1 s; a spinner fits an unknown wait under about 3 s; past 10 s
  show progress or a message.
- Empty state: one line of why, one action. Error state: what happened,
  what to do, never the technical code alone.
- Loading on a button: swap the label, keep the width.

Traps: a modal opened by page load; an error that clears when the user
types so they cannot read it; focus not returned to the opener on
close.
