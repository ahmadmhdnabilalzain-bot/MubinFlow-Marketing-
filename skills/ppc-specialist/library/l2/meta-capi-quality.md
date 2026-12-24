# Meta Conversions API: match quality, deduplication and diagnostics

Use when Meta shows a low Event Match Quality (EMQ), doubled
conversions, or purchases that never reach Meta. The pack's
[conversion signals](../../frameworks/conversion-signals.md) explains the
signal ladder and [Meta build](../../playbooks/meta-campaign-build.md)
the campaign; this file is the quality reference.

Decision rule: send every conversion from both the browser Pixel and
the server with the same name and a shared event ID, add as many match
keys as you lawfully hold, then read the diagnostics weekly.

Map: dedup from "Deduplication"; match from "Match quality"; checks
from "Diagnostics".

## Deduplication

Meta tries to deduplicate identical Pixel and server events two ways
[S9150]:
1. Event ID and event name (recommended): the Pixel's `eventID` (the
   fourth argument of `fbq('track', ...)`) must equal the server's
   `event_id`, with the same event name [S9150].
2. `fbp` and/or `external_id` with the same event name, passed from
   both sides [S9150].
Meta advises sending event ID, external ID and `fbp` together
[S9151]. Events are only deduplicated if received within 48 hours of the
first one with that ID [S9150]. Deduplication generally works when the
browser event arrives first; a server event is kept if no browser
event was received [S9150]. Use the order ID for purchases; for other events
generate one random ID in the browser and reuse it for the server
call. Trap: a new ID created separately on the server, which doubles
every purchase.

## Match quality

EMQ is a score out of 10 showing how well the customer information
sent matches events to a Meta account; it is calculated from which
parameters arrive, their quality, and the share of events matched
[S9152]. It is available for web events only [S9152]. Unmatched events
count only for basic measurement, not attribution or delivery
[S9151]. High-value keys: email, phone, IP address, user agent,
`fbp`, `fbc`, names [S9151][S9153]. Rules:
- Always send IP address and user agent from the visitor's browser,
  not your server's; a server IP is an "empty" or "relay" IP error
  [S9152 diagnostics list; judgment on cause].
- Hash email, phone, names and similar with SHA-256 after trimming and
  lower-casing; the SDK hashes for you [S9151].
- Phone in international format (+971...) before hashing [judgment].
- Refresh `fbp` and `fbc` values regularly; they are cookie values
  that change [S9151]. Capture `fbc` from the `fbclid` on landing and
  store it with the lead, like a Google click ID.
- `action_source` must be true for the event [S9151].
- Test with the Test Events tool using your own details [S9151].
Starting point: aim for 6 or more on Purchase and Lead, and 8 or more
where the checkout holds email and phone [judgment; Meta gives no
target]. Depart: a thin event on a site with no logins and no email
field cannot reach the top bands; accept it.

## Diagnostics

The Dataset Quality API and Events Manager show, per event: EMQ with
key coverage; event coverage (7-day average of Pixel events also
covered by the server with shared dedup keys); dedup key feedback;
value and currency problems; and upload delay, with the share arriving
over 2 hours and over 24 hours late [S9152]. EMQ issue types include
empty IP, relay IP, IPv4, low `fbc` coverage, and placeholder emails
or phones [S9152]. Weekly routine: open each key event, note EMQ and
coverage, fix the lowest, record the date.

Late events (hours or days) hurt delivery; send in real time, and
send offline sales through the offline route in
[lead routes](../../frameworks/meta-lead-routes.md).

## UAE points

Consent: UAE data-protection practice and the client's privacy notice
decide what may be sent; where that is not clear, hold the field and go on; the
pack claims no compliance ([UAE angle](../../uae.md)). WhatsApp leads carry no
browser keys; capture `fbc`, IP and consent at the page before the redirect, as
for [Google click IDs](offline-conversion-import.md).

## Choosing

- Pixel only: fits a tiny test; does not fit iPhone-heavy traffic or
  a purchase goal.
- Partner integration (platform plugin): fits Shopify and Woo; check
  EMQ afterwards because defaults omit keys.
- Direct server (the client's own code): fits custom shops and CRMs
  whose developer runs it; we set up no tagging server [judgment].
- Offline events: fit leads sold by phone; need a stored click or
  contact key.

Failure modes: server IP sent; event IDs not matching; no refresh of
`fbc`; purchases deduplicated away because IDs repeat.
