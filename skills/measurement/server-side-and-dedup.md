# Server-side events and de-duplication

Verified: 2026-12-06. Rules are set by each platform and change; re-test
after any platform notice.

Use when adding server events (conversion APIs) next to browser pixels,
when browser and server counts disagree, or when a platform shows more
conversions than the order system. Stack context:
[tracking stack](tracking-stack.md).

## Map

- Lines 21-31: why both browser and server.
- Lines 32-68: de-duplication, platform by platform.
- Lines 69-105: how to test.
- Lines 106-121: match quality.
- Lines 122-135: where server events run.
- Lines 136-145: what server-side does not do.
- Lines 146-158: what usually goes wrong.

## Why both

- The browser pixel sees the page but is blocked or shortened by
  browsers, blockers and consent choices.
- The server event comes from your system after the action, so it
  survives those limits, but it lacks browser context unless you pass
  it along.
- Send both for the same action and let the platform merge them. Sent
  without a shared id, one action counts twice. Sent only from the
  server without browser identifiers, matching is weak.

## The de-duplication rule, platform by platform

- **Meta**: the pixel's event id must equal the Conversions API
  `event_id`, and the event names must match. The window is 48 hours
  from the first event with that id. When both arrive, Meta prefers the
  first one received when they do not meaningfully differ [S1]. Pixel
  side: the id is the fourth argument to the track call (an event
  options object) [S1].
  - Fallback when no id exists: event name plus `fbp` and/or
    `external_id`; it works only if the browser event arrives first
    [S1]. Do not plan on the fallback.
  - Events sent from only one source are not de-duplicated [S1].
- **TikTok**: the pixel and the Events API must carry the same event and
  `event_id`. Duplicates from the same channel are removed within 48
  hours; duplicates across channels are merged when they arrive after 5
  minutes and within 48 hours; the first event received is kept for
  reporting [S11].
- **LinkedIn**: create a conversion rule per source (browser, server).
  Use the same `eventId` on the Insight Tag event and the Conversions
  API event; when both arrive, the API event is discarded and the
  Insight Tag event is counted [S21].
- **Snapchat**: pixel `client_dedup_id` equals the API `event_id` for
  the same event name; for purchases a fallback matches
  `transaction_id` to `order_id`. The window is 48 hours from the
  first event [S25].
- **Google Analytics**: purchases are counted once per `transaction_id`;
  empty or constant ids break it [S61]. The Measurement Protocol does
  not add other de-duplication; do not send an event from both the tag
  and the server unless you rely on `transaction_id` [S82]. The exact
  `refund` event is exempt, so partial refunds repeat; table and
  checks in [import and de-dup](ga4-import-and-dedup.md) [S37002].
- **Google Ads**: conversions from the tag and imports share an order
  id field for sales; a duplicate gclid plus conversion name and time
  is not reported twice on offline import [S74].

Pattern: generate one id when the action occurs (an order number, or a
uuid created at submit time) and pass the same value to the browser
event and to the server payload. Never generate the id twice.

## How to test (do this before launch and quarterly)

1. Place a test order or submit a test lead. Note the id sent.
2. In the platform's test tool (Meta Events Manager Test Events; the
   TikTok and LinkedIn test tools) confirm the browser event and the
   server event both arrive with the same id and the same name [S2].
3. Check the platform's deduplication indicator: events should appear
   once in the reporting, with both sources listed where the tool shows
   it. [Meta's own page, read 2026-12-14, points to its "Verifying your
   setup" guide for the check; the view's name is not given there
   [S14341].]
4. Compare counts for 7 days: server events, browser events and the
   merged total in Ads Manager. Merged should be close to the larger of
   the two, not their sum. Rule [judgment]: merged up to 1.1 times the
   larger source, and within 5 percent of the order system, is healthy;
   above 1.1 times the larger source, or above the order system by
   more than 5 percent, is partial failure; about 2 times the larger
   source (the sum) means no de-duplication at all.
5. Break test: send the server event with a different id; confirm it
   counts twice, then fix it. This proves that the test can fail.

### Worked example (Rimal Roastery, fictional week)

Browser purchase events 640; server purchase events 905; order system
912 purchases; Meta reports 931 purchases.
- Merged 931 is above the order system's 912: a 2.1 percent excess, within
  normal (view-through and timing) [judgment]. The sum 640 + 905 = 1,545
  would indicate failure; it is not what Meta shows, so
  de-duplication works.
- Server 905 / 912 order system = 99.2 percent coverage; browser 640 /
  912 = 70.2 percent: the browser lost 29.8 percent of orders to
  blockers, consent and shortened cookies.
- If the merged figure had been 1,420: 1,420 / 905 = 1.57, above the
  1.1 limit, and 1,420 / 912 is 56 percent over the order system: a
  partial failure (about 515 duplicates, roughly 80 percent of the 640
  browser events lacked a matching id); fix the id passing in the
  checkout script. A merged figure near 1,545 would be no
  de-duplication.

## Customer information and match quality

- Match quality depends on the identifiers sent with the server event.
  On Meta, Event Match Quality is scored out of 10 per server event,
  applies to web events only, and rises as more good parameters (email,
  phone, name, IP address and user agent) are sent; only matched events
  help attribution and delivery [S2].
- Hashing rules (Meta): email trimmed, lowercased, then SHA-256; phone
  with symbols, letters and leading zeros removed and the country code
  included (UAE numbers start 971), then SHA-256; `fbp` and `fbc` are
  cookie values and are not hashed [S3].
- Google's enhanced conversions normalise and hash the same kinds of
  fields with SHA-256 [S72]; send only data the person agreed to share.
- Pass the browser identifiers (click ids and platform cookies) to the
  server with the order; without them match quality drops.

## Where server events run

- **Direct from the shop platform**: native connectors; fast to set up;
  less control.
- **From a tagging server**: one browser event feeds several vendors
  through a server container on a first-party domain [S80][S81]. We
  set none up, as somebody must watch it.
- **Google tag gateway**: serves the Google tag from the site's own
  domain; set-up and test are in web-developer
  frameworks/server-side-and-dedup.md.
- **From the back end or CRM**: the right place for qualified, won and
  refunded stages; send with the stored click id and hashed data.
- Whatever the route: log what you send (event, id, time, status) so a
  disagreement can be investigated.

## What server-side does not do

- It does not make declined consent irrelevant: if a person declined
  advertising use, do not send their identifiers for advertising (see
  [consent and privacy](consent-and-privacy.md)).
- It does not fix a wrong event. A badly defined conversion is still
  wrong on the server.
- It does not remove platform over-claiming; attribution still differs
  (see [attribution](attribution.md)).

## Failure modes

- **Counts double after launch**: id missing or different; fix the id.
- **Server events rejected**: missing required fields, wrong timestamp
  (older than the platform window) or unmatched users.
  LinkedIn accepts conversion times within the past 90 days only [S20];
  GA4 Measurement Protocol backdates up to 72 hours [S82].
- **Events arrive minutes late**: the pixel event arrives first, so
  the fallback matching works; if the server event arrives first the
  fallback fails [S1].
- **Duplicate across tag manager and plug-in**: two senders; remove one.
- **Test events pollute reports**: use the test tool's test code or a
  test flag; exclude test orders.

## Read again on 2026-12-14

Meta's deduplication page [S14341]:
- Events are the same when the pixel `eventID` and the server
  `event_id` match and the event names match, sent to the same pixel
  within 48 hours of the first one received. The later event is
  dropped; if the two do not differ much in content, the one received
  first is preferred.
- It mainly works for a browser event followed by a server event;
  a server event is not discarded if no browser event came in the
  past 48 hours, even if an identical browser event comes after it.
- Two browser events, or two server events, with the same content are
  both kept: this method does not clean a single source.
- Advertisers who never send the same event by both routes need no
  dedup at all.
- In the browser the id goes in the fourth argument of `fbq`, as
  `{eventID: '...'}`; for a pixel image tag it is the `eid` parameter.

TikTok's developer page and help page [S16507][S16508]:
- The key is the pixel code (`event_source_id`), the event name and
  `event_id`. Same key inside 48 hours: the first is kept, later ones
  dropped; a later one inside 5 minutes is merged into the first.
- Fallback with no `event_id`: the first-party `_ttp` cookie, sent in
  `user.ttp`, drops an Events API event that arrives within 5 minutes
  of a browser event with the same pixel, event and `_ttp`. It never
  drops the browser event, and it applies only when the server payload
  carries no `event_id` [S16507].
- Check it on the pixel's detail page: "Server & Browser" counts a
  doubly sent event once [S16507].

## Choosing

- Shop with pixel and Conversions API: shared order number as the id
  for `Purchase`; one uuid made at submit for `Lead`.
- Server only (no pixel): no dedup needed; protect against double
  firing in your own code with the order id.
- Pixel fires late on slow phones: send the server event after the
  browser one if you can; at least send both inside 48 hours.
- TikTok with pixel and Events API: one `event_id` on both; use the
  `_ttp` fallback only when the server cannot get the id, and then
  leave `event_id` off the server payload [S16507].
- Same lead submitted twice by the visitor: the CRM, not the ad
  platform, must remove the repeat.

## Traps

- Different names (`purchase` against `Purchase`): no match.
- An id built from the timestamp on each side: never equal.
- Reading "merged equals the sum" as healthy.
