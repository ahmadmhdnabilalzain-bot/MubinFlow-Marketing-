# WhatsApp: templates, media, Status and Channels

Advice only for campaigns and templates: not a service we sell.
We do not answer client WhatsApp chats: an ad sends people to the
client's WhatsApp or booking link and the client replies.

Verified: 2026-12-14 (messaging limits, per-user cap, pricing and
sunset dates re-read 2026-12-10)

Map: limited-time offers, category and time to live, from "Limited-
time offer templates"; the per-user wait, from "Messaging limits".

Limits below are for the WhatsApp Business Platform (Cloud API).
Status and Channels have no developer spec; see the end.

## Template components [S46]
- Only the body is required; one body, one footer, one header.
- Text header: 60 characters, one variable, no Markdown characters.
- Body: 1,024 characters; supports several variables; each variable
  needs a sample value at creation.
- Footer: 60 characters.
- Media header: image, video, GIF or document (PDF); upload with the
  Resumable Upload API. A GIF is an MP4 up to 3.5 MB and only for
  Marketing Messages API; larger files show as video [S46].
- Location header: Utility or Marketing templates only; no live
  location.

## Template buttons [S46]
- Up to 10 buttons in total; button label 25 characters.
- Quick replies: up to 10; group them together, never between other
  button types (an invalid order returns an error).
- URL buttons: up to 2; URL 2,000 characters with one variable at the
  end; percent-encode special and Arabic characters in the variable.
- Phone number button: one; number 20 characters.
- Copy code button: one; 20 characters.
- With more than 3 buttons only two show, the rest sit behind "See
  all options". Four or more buttons, or quick reply plus another
  type, cannot be viewed on WhatsApp desktop [S46].

## Limited-time offer templates [S30020]
Page updated 2026-12-08. A limited-time offer (LTO) template shows
an expiry and a running countdown on an offer code.
- Category: MARKETING only. No footer component [S30020].
- Parts, in order: optional header (image or video only, not text or
  document), the LTO component, body, buttons [S30020].
- LTO text (the heading above the timer): up to 16 characters, for
  example "Expiring offer!". `has_expiration` true shows the expiry
  [S30020].
- Body: up to 600 characters, not 1,024; variables count, and their
  examples count against the 600 [S30020].
- Copy-code button: the code is up to 15 characters at send time (the
  general copy-code button above allows 20). URL button label 25
  characters; URL up to 2,000 with one variable at the end [S30020].
- Expiry at send time: `expiration_time_ms`, a Unix timestamp in
  milliseconds; required. The timer is a fixed string and turns red
  when viewed within the last hour of the offer. After expiry the
  copy-code button disappears [S30020].
- Web and desktop WhatsApp show the message without the timer
  [S30020]. Say so to a client whose buyers shop on desktop.
- Offer expiry is not delivery time. Delivery uses the time to live
  (TTL), below.

## Template category and time to live [S30021][S30023]
- Category: a template whose contents are unclear, for example only
  `{{1}}` or "Congratulations!", is categorised MARKETING, as is a
  template that mixes utility and marketing content (an order update
  with a promotion) [S30023]. A variable-only body is therefore
  billed at the marketing rate. Write real words around every
  variable.
- TTL is how long WhatsApp keeps retrying an undelivered message
  before dropping it. Defaults: authentication 10 minutes; utility
  and marketing 30 days (authentication templates made before
  2024-10-23 30 days). Custom range through
  `message_send_ttl_seconds`: authentication 30 to 900 seconds;
  utility 30 to 43,200 (12 hours), or -1 for 30 days; marketing
  43,200 to 2,592,000 (12 hours to 30 days), marketing only through
  the Marketing Messages API for WhatsApp [S30021].
- A template reclassified by an automatic category update has its
  custom TTL cleared to null; set it again in the new range
  [S30021].
- For an offer that ends tonight, set the marketing TTL no longer
  than the offer. A message delivered after the offer ended is a
  complaint [judgment]. A message not marked delivered by the end of
  its TTL is dropped [S30021].

## Media sizes [S47]
- Image: JPEG, PNG or static WebP, 5 MB, 8-bit RGB or RGBA, no edge
  over 4,096 px.
- Video: MP4 or 3GP, 16 MB; H.264 and AAC only; use Main or Baseline
  profile without B-frames, moov atom first (ffmpeg faststart).
- Audio: 16 MB; AAC, AMR, MP3, M4A, OGG with Opus (mono).
- Document: 100 MB; PDF, Office files and TXT.
- Stickers: static 100 KB, animated 500 KB, WebP.
- Inbound media above 100 MB is refused [S47].
- Media IDs from an upload last 30 days; IDs from webhooks last 7
  days; download URLs last 5 minutes [S47].

## Messaging limits and throughput
- Limit: unique users a business portfolio can message outside a
  customer service window in a moving 24 hours; new portfolios start at
  250, then 2,000 (scaling path), 10,000, 100,000, unlimited [S58].
- Portfolio level: all numbers in the portfolio share it [S58].
- Auto-scaling needs high message quality and use of at least half the
  current limit in the last 7 days; the rise comes within 6 hours [S58].
- Throughput: 80 messages a second per number by default, up to 1,000;
  the upgrade needs an unlimited limit and 100,000 or more users in 24
  hours [S59]. Business-app numbers are fixed at 20 [S59].

- Limit lookup: the old `messaging_limit_tier` field is deprecated;
  read `whatsapp_business_manager_messaging_limit` instead [S58].
- Scaling path to 2,000: verify the business, have the partner verify
  it, or deliver 2,000 messages outside windows to unique numbers in
  30 days with high-quality templates [S58].
- Wait after a per-user marketing limit: at least 24 hours before
  resending that template to that user. Resending several times in
  24 hours to a user at the limit can block further attempts to that
  user for up to 24 hours with error 131049; other users are not
  affected. A reply from the user opens a 24-hour service window and
  marketing sent inside it does not count [S30022][S30024]. From
  March 2027 error 131066 is returned when delivery fails for
  template quality or price, and 131049 stays for the healthy-
  engagement limit [S30024]. Error 131050 means the user stopped
  marketing from the business: never retry [S30024].
- Per-user marketing cap: unpublished and adaptive; marketing messages
  sent inside an open customer-service window do not count; error
  131049 means wait at least 24 hours, and repeated retries extend the
  block for up to 24 hours [S88].

## Dates that change what you can send
- Cloud API stops sending marketing messages on 13 October 2027;
  accounts created from 13 April 2027 cannot send marketing on it.
  Utility, authentication and service stay on Cloud API [S87].
- Service messages (after 1,000 a month per number) and utility
  messages inside the window are charged from 1 October 2026 [S86].
- UAE rates read 2026-12-14, AED per delivered message: marketing
  0.2115; utility, authentication and service 0.0576; the 1 January
  2027 card is the same [S16901][S16902]. A rate seen earlier is a
  snapshot: read the card and write the date on the day you quote.
  The consumer pricing site still shows four categories, free service
  and a 72-hour window; it lags the developer page [S16903].
  On 2026-12-14 the pricing page states it plainly: service messages
  are charged from 1 October 2026 after the first 1,000 a month per
  business phone number (no roll-over), a fifth category (Meta Business
  Agent) exists from 1 July 2026, and rate updates take effect on 1
  January 2027 [S14462][S16900]. The 10 December disagreement is resolved.
- Meta changes prices only on 1 January, 1 April, 1 July and
  1 October [S86]; re-read the card after each date.
The cost model sits in the CRM and email pack's WhatsApp cost-model
framework.

## Session messages are not templates
Inside the 24-hour customer service window a business may send
interactive messages; their limits differ from templates [S60][S61].
- Reply buttons: up to 3; label 20 characters; body 1,024; footer 60
  [S60].
- List: button 20, body 4,096, header 60, footer 60; up to 10 sections
  and 10 rows in all; row title 24, row description 72 [S61].
- Template buttons allow up to 10 and labels of 25 characters [S46].

## Arabic and character counts
- Limits are in characters. Test Arabic body text with variables;
  variable values are substituted after the template is accepted and
  can push the
  rendered message past the visible area [judgment].

## Status and Channels
- Status image or video sizes, and Channel post limits, were not on a
  developer page. Treat them as [unverified]; test the upload in the
  app and record the result with its date.

Law and platform ad policy: see the
[compliance pack](../../compliance/SKILL.md).
Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Re-read 2026-12-14 [S14484]
Template components (body 1,024, header and footer 60, button labels 25,
up to 10 buttons), messaging limits (250 start, 2,000 by a scaling path,
then 10,000, 100,000 and unlimited by automatic scaling), throughput (80
messages a second by default, 1,000 by automatic upgrade, 20 for numbers
shared with the Business app) and the marketing sunset (accounts created
from 13 April 2027 cannot send marketing on Cloud API; the global stop is
13 October 2027, with the Marketing Messages API for WhatsApp as the
successor) were all read again and match.

## Advanced methods
1. **Template library by purpose.** Keep a named set: order
   confirmation (utility), delivery update (utility), abandoned cart
   (marketing), win-back (marketing), one-time code (authentication);
   each with a version and a quality rating.
2. **Warm-up plan.** For a new portfolio start with the 250 limit:
   send to engaged contacts in daily batches of 50 to 100, keep
   templates high quality, and plan the path to 2,000 [S58][judgment].
3. **Webhook headroom.** Size the webhook server for three times the
   outbound rate [S59].
4. **Per-user cap handling.** On error 131049 do not retry for 24
   hours; queue and keep the sequence idempotent.
5. **Migration plan.** Plan marketing sends on the Marketing Messages
   API well before 13 April 2027 for any new account.

## Choosing
- Order and delivery updates: utility templates. Not marketing
  templates, which cost more.
- Re-engagement: marketing template with a quick reply and a URL
  button; stay under 3 buttons so all show.
- Enquiries from ads: the client replies, inside the 24-hour window,
  with a session message and reply buttons; the entry point window
  avoids charges [S14462]. We do not answer chats.
- Small business with the Business app: expect the 20 messages a
  second cap when Cloud API is shared.

## Traps
- More than 3 buttons: only two show; desktop may not show them.
- Quick replies placed between other button types; the API errors.
- Percent-encoding missing in a URL variable with Arabic text.
- Treating a template as free because it was sent inside a window.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S47] [S58]
[S59] [S88] [S87] [S86] [S14462] [S60] [S61] [S14484].
Not readable today (bot check, script-only page or empty): [S46]. Lines resting
only on them keep the earlier dated reading and are [unverified] until the page
is read.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
