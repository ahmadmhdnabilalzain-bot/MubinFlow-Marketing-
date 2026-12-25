# Worked example: Marjan Movers, Dubai (invented)

Marjan Movers is an invented home-moving firm in Dubai with a call
centre open 8 am to 10 pm. Budget AED 12,000 a month on Search; most
leads are phone calls and WhatsApp chats; most calls are price shoppers.
Method: [signal quality sprint](signal-quality-sprint.md).

## Problem

Smart Bidding reported 140 conversions in a month; the call centre
logged 60 qualified quotes and 11 bookings. Cause: every call over
one second counted as a conversion.

## Fix

1. Call asset kept, with call reporting on [S9111]. Call recording
   quality scoring is limited to calls in the US or Canada, so
   Marjan uses duration: a call counts after 60 seconds [S9111]
   [judgment].
2. Schedule: ads run 8 am to 10 pm only, so no one pays for
   unanswered calls [S9100].
3. The landing page stores the `gclid` before the WhatsApp redirect;
   the sheet adds stage "quote given" and "booked" with the click ID
   and a +04:00 time ([offline import](offline-conversion-import.md)).
4. Two conversion actions: quote given (secondary for 3 weeks) and
   booked (primary after).
5. Upload every morning; fix errors from the results file.

## Checks

- Calls over 60 seconds against the call-centre log per week.
- Upload errors: none for time zone after week one.
- Cost per booked move, the figure the owner reads.

Failure modes met: first upload without a time zone; a week with no
upload; a duplicate booking row dropped by design [S9121].
Choosing note: a lead form asset was rejected because a moving quote
needs a conversation, and WhatsApp suited better.

## Traps in this case

- **Counting every call.** 140 conversions against 11 bookings: the
  count measured ringing, not moving.
- **Importing without a time zone.** The first upload failed on it;
  every row carries +04:00.
- **Losing the click ID at the WhatsApp redirect.** The page stores the
  `gclid` before sending the visitor on, or the booking cannot be
  matched.
- **Switching the primary action at once.** Quote given stays
  secondary for three weeks so bids keep a signal while booked
  volume builds.
- **Calling duration a quality score.** Sixty seconds is a proxy, not a
  measure of intent.
- **Reading cost per call.** The owner reads cost per booked move.
