# Calls to action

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
5. Make the control large enough: at least 24 by 24 CSS px under WCAG
   2.2 level AA [S11]; Google advises about 48 px with about 8 px
   spacing [unverified]. Use 48 px for primary mobile buttons.
6. On mobile keep the primary action reachable: a sticky bar with
   WhatsApp, call and book works on long pages. Make sure it does not
   cover the content or the cookie banner.
7. Do not run two equal buttons that compete (Book / Call / WhatsApp
   / Download); rank them.

## WhatsApp as a call to action

- Build the link as `https://wa.me/<number>` with the full
  international number and no plus sign, zeros, brackets or dashes;
  add `?text=` with URL-encoded prefilled text [S23]. UAE example
  shape: `https://wa.me/9715XXXXXXXX?text=...`.
- Prefill a message that names the page or service ("Hi, I would like
  to book a laser consultation") so the team knows the source and the
  customer need not type. Use a different prefill per page to tell
  sources apart (see [conversion counting](conversion-counting.md)).
- Click-to-WhatsApp ads exist on Meta; ad set up needs a Page linked
  to a WhatsApp number [unverified].
- Promise a realistic response time and staff it. A WhatsApp button
  that is answered next morning loses emergency jobs.
- A WhatsApp click is a micro conversion; the lead is the first
  customer message. Count both.

## Phone

- Use a `tel:` link on mobile with the full number
  `+971...`. Show the number as text too; some people want to save it.
- Show opening hours next to the number. After hours, switch the
  button to WhatsApp or a callback form.
- Count calls: see [conversion counting](conversion-counting.md).

## Judging a call to action

Score each: visible without scroll (mobile and desktop), contrast, size,
verb and outcome, risk reduction, matches the next step. Anything
failing two of six goes to the backlog with evidence.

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
