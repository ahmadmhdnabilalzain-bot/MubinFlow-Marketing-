# Feedback and trust signals

Use when a page must earn trust before a booking, a payment or a call,
or when feedback to the user feels missing, late or noisy.

Map: feedback from "Feedback"; trust from "Trust"; UAE signals from
"UAE"; proof from "Proof"; cautions from "Cautions".

Verified: 2026-12-13

## Feedback

- Every action gets a response: immediate (under 0.1 s) for taps and
  toggles, within 1 s for navigation, a progress indicator beyond that
  [S44].
- Match the channel to the weight of the event: state change for a toggle;
  toast for a saved item; inline message for a field; full page for a
  completed order ([states](../interface/modals-and-states.md)).
- Say what happened and the next step: "Booked for Sat 14 Feb, 4 pm.
  We sent the details to your phone."
- Do not use more than one feedback channel per event.
- Sound and haptics: off by default on the web; never required to
  understand a state.
- Motion as feedback: 100 to 200 ms; reduce under the user's setting
  [S69].

## Trust

Visitors decide in seconds whether a business is real. Provide, above
the fold or one scroll away: [judgment]

- Who: the business name, a real photo of the place or team, the licence
  or registration the client holds (state it as a fact, never "certified"
  or "approved" unless the client's document says so).
- Where: address with a map pin, emirate and area, opening hours.
- How to reach: phone and WhatsApp in 44 px buttons, an email, response
  time ("we reply in under 10 minutes").
- Price: from-prices in AED, stated; or a clear quote process.
- Proof: real reviews with source and date, ratings with the count,
  client logos only with permission, before and after only when real.
- Policy: cancellation, refund, delivery in plain words near the action.
- Security: payment methods, a lock only where it is true; privacy line
  next to forms.

## UAE

- Where the client chose Arabic and English, show them equally well; a poor
  Arabic page signals a weak business.
- WhatsApp is the expected contact route for local services
  [judgment]; a visible button with the number.
- Opening hours with Friday and Ramadan variants; public holiday notice.
- Trade licence number in the footer where the business has one, and a
  tax registration number only if the client gave one. [judgment]
- Prices shown as final; dirham written as "AED" until the glyph is
  widely available ([numerals](../type/hierarchy-and-numerals.md)).

## Proof

- Specific beats general: "Over 1,200 appointments in 2026" only if the
  client can show it; invented numbers are never used.
- Near each claim put its evidence; far claims read as slogans.
- Reviews: show the star mean, the count and the three most recent;
  link to the source profile.
- A page with no proof states what it can: guarantee, process, who is
  behind it.

## Cautions

- Dark patterns (hidden costs, fake timers, pre-ticked consent, forced
  continuity) destroy trust and may break consumer rules; do not use.
  Law and platform policy are in the compliance pack; this file does not
  cover them.
- Do not claim awards, certification or regulator acceptance without a
  document.
- Pop-up chat openers that cover the primary button lose more than they
  win; open on request.

## Choosing

- Feedback channel by event: a state change for a toggle; a toast for a
  save; an inline message for a field; a full page for an order. One
  channel per event.
- Proof by claim: a number only when the client can show it; a named
  source and date for a review; a process line (what happens next) when
  there is no proof yet.
- Trust above the fold or one scroll away: a local service puts phone,
  WhatsApp, area and hours first; a higher-value purchase adds licence
  line, policy and proof within one scroll.
- Chat opener: on request, never an auto pop-up over the main action.
- Urgency: only real, dated, and stated (a booking slot that is
  actually limited); never a fake timer.

Traps: an invented review count; a lock icon where no secure payment
exists; "certified" without a document; Arabic that reads machine-made
beside polished English.
