# Calls to action

Verified: 2026-12-14 (GOV.UK and Google Pay pages read 2026-12-14
[S15721][S15723].)

Use when writing or judging buttons, links, WhatsApp, phone and
booking routes. For the page-level layout see
[message match](message-match-and-first-screen.md).

## Rules

1. One primary action per page, repeated at natural decision points
   (first screen, after proof, after pricing, end). Secondary actions
   look different and sit lower in priority [judgment].
2. Name the outcome and the cost of the click: "Book a consultation",
   "Get a quote in 10 minutes", "Message us on WhatsApp". Avoid
   "Submit" and "Click here".
3. Match the promise of the preceding copy; a "free quote" button must
   lead to a quote request, not a sales funnel.
4. Reduce risk beside the button: "No obligation", "Reply within 15
   minutes in working hours", only if the business keeps the promise.
5. Make the control large enough: 44 by 44 CSS px or more for anything
   tapped on a phone, 48 for primary mobile buttons, about 8 px apart [S17];
   only a link inside a running sentence is exempt. WCAG AA asks less [S16].
6. On mobile keep the primary action reachable: a sticky bar with
   WhatsApp, call and book works on long pages. Make sure it does not
   cover the content or the cookie banner.
7. Do not run two equal buttons that compete (Book / Call / WhatsApp
   / Download); rank them.

## WhatsApp as a call to action

- Build the link as `https://wa.me/<number>` with the full
  international number and no plus sign, zeros, brackets or dashes;
  add `?text=` with URL-encoded prefilled text [S45]. UAE example
  shape: `https://wa.me/9715XXXXXXXX?text=...`.
- Prefill a message that names the page or service ("Hi, I would like
  to book a laser consultation") so the team knows the source and the
  customer need not type. Use a different prefill per page to tell
  sources apart.
- Click-to-WhatsApp promotions exist on Meta; ad set up needs a Page linked
  to a WhatsApp number [S46].
- Promise a realistic response time and staff it. A WhatsApp button
  that is answered next morning loses emergency jobs.
- A WhatsApp click is a micro conversion; the lead is the first
  customer message. Count both.

## Phone

- Use a `tel:` link on mobile with the full number
  `+971...`. Show the number as text too; some people want to save it.
- Show opening hours next to the number. After hours, switch the
  button to WhatsApp or a callback form.

## Judging a call to action

Score each: visible without scroll (mobile and desktop), contrast, size,
verb and outcome, risk reduction, matches the next step. Anything
failing two of six is a finding, with the evidence.

## Button wording and placement, read 2026-12-14 [S15721]

- The GOV.UK design system writes button text in sentence case naming
  the action: "Start now", "Sign in", "Continue" when nothing is saved,
  "Save and continue" when it is, "Pay", "Add another", "Confirm and
  send" or "Accept and send" where legal content must be agreed
  [S15721]. The wording is a model for any service flow,
  not a UAE rule.
- Use one default (primary) button for the main action; several main
  buttons lower the impact of each and make the next step unclear
  [S15721]. Align the primary button to the form's left edge in left-to-
  right pages [S15721]; mirror it in Arabic pages [judgment].
- Add words where the action needs them ("Add another address") rather
  than a bare verb [S15721].
- Google Pay's brand guidelines ask for the official button asset with
  clear space, the exact name without abbreviation or translation, the
  option shown as a primary payment method, and guest checkout to speed
  payment [S15723]. If the page offers a wallet, follow them or the
  integration will not pass approval.

## Choosing

- Service page, WhatsApp-led: primary "Message us on WhatsApp" with a
  prefilled text; phone as secondary. Does not fit: three equal buttons.
- Booking with a calendar: "Book a time" opens the calendar on click;
  "Submit" never. Near alternative: a short form with "Request a time".
- Checkout: "Pay" or "Confirm and pay" at the last step only; "Continue"
  earlier. Does not fit: "Buy now" on a step that still collects data.
- After-hours visit: swap the phone button for WhatsApp or a callback
  form and say when someone answers.
- Arabic page: the Arabic verb leads the label and the button sits at the
  start edge; do not translate the English label word for word.

## More traps

- A second filled button for a minor action such as "Back".
- A sticky bar covering the cookie banner or the form's submit button.
- Button text that promises "free" for a step that asks for a card.

## Evidence note

Button colour and wording studies mostly come from vendors with small
samples; do not quote them. Contrast, size, position and clarity are
the reliable levers [judgment].

## Failure modes

- Button text in English on an Arabic page.
- A call to action that opens the dialler on desktop.
- Pop-ups on first load that block the call to action.

## Check first when results are bad

Click-through rate on the button by device; scroll depth to first
button; taps on dead areas in recordings.

## The check on every page, phone and laptop

- The first screen at 360 by 640 holds the promise, a piece of proof and
  one action [judgment].
- Anything tapped is at least 44 by 44 CSS px; primary buttons and form
  fields 48 px on a phone.
- The primary action is within reach of a thumb; a sticky bar is tested
  and never covers a focused field.
- A pop-up, banner or video never covers or blocks the call to action or
  the WhatsApp button. No full-screen takeover on a phone. A close
  control is visible, a tap outside closes it, and on an Arabic page it
  sits on the left.
- Nothing essential hides on the phone layout, and both languages pass.
