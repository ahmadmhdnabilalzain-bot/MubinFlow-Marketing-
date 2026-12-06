# WhatsApp: templates, media, Status and Channels

Verified: 2026-12-06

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

## Arabic and character counts
- Limits are in characters. Test Arabic body text with variables;
  variable values are substituted after approval and can push the
  rendered message past the visible area [judgment].

## Status and Channels
- Status image or video sizes, and Channel post limits, were not on a
  developer page. Treat them as [unverified]; test the upload in the
  app and record the result with its date.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
