# Live run: the website order in code (LEDGER 4lm, 4lo, 4lc, 4kg)

Run on 16 Dec 2026, no paid call. `run.mjs` drives the real
`tools/visual-flow.mjs` on temporary copies; `output.txt` is its answer.
`faults.mjs` plants nine faults one at a time (`faults.txt`): each makes a
test fail and the restored file passes again.

- **A, client case (an upgrade).** The concept is refused with no council
  record and with no website study; a council on one vendor over 300
  seconds is refused; the owner may not pick on a client job; a picture
  the director did not shortlist is refused; no step builds before the
  pick or on another design; the motion is chosen after the pick by the
  client; a static site refuses `website-motion` by rule; the build is
  refused unpaid, then refused until the design and motion are signed,
  then starts.
- **B, a new site.** No website study needed; strategy, brand and brief
  are cited only when signed (a concept that leaves out a signed one is
  refused; with none signed, none is asked for).
- **C, our own site.** The owner picks and chooses motion; payment is
  skipped only with the recorded stand-in; the same build with no
  stand-in is refused unpaid.

Limits: the pictures, concepts and council are the contract's fictional
fixtures (the council code is not merged); the real council output is not
exercised here. Payment is the order's `paid` flag in the tool; in the
engine the host passes `paid` (from `marketingMonthPayment`) and `ownSite`.
