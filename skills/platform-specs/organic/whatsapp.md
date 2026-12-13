# WhatsApp: templates, media, Status and Channels

Verified: 2026-12-06 (messaging limits, per-user cap, pricing and
sunset dates re-read 2026-12-10)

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
- Per-user marketing cap: unpublished and adaptive; marketing messages
  sent inside an open customer-service window do not count; error
  131049 means wait at least 24 hours, and repeated retries extend the
  block for up to 24 hours [S88].
- Marketing templates are not delivered to US (+1) numbers [S88].

## Dates that change what you can send
- Cloud API stops sending marketing messages on 13 October 2027;
  accounts created from 13 April 2027 cannot send marketing on it.
  Utility, authentication and service stay on Cloud API [S87].
- Service messages (after 1,000 a month per number) and utility
  messages inside the window are charged from 1 October 2026 [S86].
- This pack prints no per-message rate. Read Meta's pricing page and
  the UAE rate card on the day you quote, and write down the date
  read; a rate seen earlier is a snapshot, not a current price.
  The pricing page and its rate card disagreed on whether service
  messages are charged when last read (10 Dec 2026): treat the
  charge as unconfirmed until the card is read again [S86].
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
