# Audio ads: Spotify, Anghami and Amazon

Verified: 2026-12-14

These rows close the loudness gap listed in the sound-designer pack.
Master each destination from the stems; one file never fits all.
See [Amazon ads](amazon-ads.md) for Alexa and Twitch audio.

## Re-read 2026-12-14 [S14479]
Spotify's audio ad specification page and creative guide were read
again and match: MP3, WAV or OGG, 50 MB, 44.1 kHz, 192 to 320 kbps,
-16 LUFS plus or minus 1.5 and a -2.0 dBTP true-peak limit, 65 words for
30 seconds, advertiser name 25 characters, long-form music ads up to 60
seconds on direct campaigns in select markets. The Careem Ads page was
re-read; it still names the splash screen at 100 percent share of voice
for 3 seconds and links its creative specs behind a form. The Anghami
figures could not be re-checked.

## Spotify (Ads Manager and direct IO) [S111][S112]

- Length: music ads 30 seconds maximum; podcast streaming ad
  insertion 30 seconds maximum. Long-form music ads up to 60
  seconds in select markets on direct campaigns, skippable after 30.
- File: MP3, WAV or OGG; 50 MB maximum; stereo; 44.1 kHz; bit rate
  192 kbps minimum, 320 kbps maximum.
- Loudness: integrated -16 LUFS, plus or minus 1.5 LUFS.
- True peak: -2.0 dBTP limit, stated on Spotify's own creative guide
  [S112] (our default elsewhere is -1; a stated sheet wins). Measure the
encoded file, not the WAV: lossy encoding can
  add peak [judgment]. Use a BS.1770 meter.
- Script: no more than 65 words for 30 seconds; 100 for 60 seconds.
- Advertiser name up to 25 characters (music); a CTA from a fixed
  list (Learn More, Shop Now, Sign Up, Order Now and others).
- Companion image: 1:1, 600 x 600 px minimum, 200 KB maximum, JPEG
  or PNG. Logo image the same shape and size.
- Canvas (optional): 9:16, 720 x 1280, MP4 or MOV, 3 to 8 seconds.
  The page lists a 200 KB limit; treat as an error on the page and
  confirm in Ads Manager [S111][unverified].
- Podcast CTA card: 640 x 640 JPG, 200 KB, advertiser name 30 and
  description 40 characters [S111].
- Tagline 40 characters. Third-party tags: click command and 1 x 1
  pixel only, HTTPS only [S111].

## Anghami

- Anghami's own help pages returned a bot wall (HTTP 403 or 406) on
  2026-12-10, and no second official page loaded. Every figure is
  [unverified].
- The sound-designer pack records 15 seconds recommended, up to
  30, with WAV, MP3 or OGG [unverified]. A third-party audio guide
  lists Anghami at 20 seconds or under, standard audio, with no file
  type [unverified]. The two disagree: the client gets the length from the
  Anghami sales contact in writing.
- The client asks for: file type, maximum size, bit depth, sample rate, loudness
  target, true-peak limit, companion image size, Arabic copy rules
  and approval time. Record the date and the name in the order's notes.

## Amazon (Alexa, Twitch, Fire TV) [S92]

- RMS normalised to -14 dBFS and peak to -0.2 dBFS; 3 MB; 10 to 60
  seconds. A different basis from Spotify: this is RMS and sample
  peak, not LUFS and true peak.

## Mastering table

- Spotify audio ad: -16 LUFS integrated (+/- 1.5); -2.0 dBTP.
- Spotify music catalogue (organic): -14 LUFS; not an ad figure.
- Amazon audio ad: -14 dBFS RMS; -0.2 dBFS peak.
- Gulf radio: the station's traffic desk names it; take it in
  writing [unverified].
- Anghami: no advertiser spec page found by search on 2026-12-14
  (only other publishers' sheets came back); unverified; ask.

## When the standard move is wrong

- Mastering the spot at -14 LUFS because the music app does: Spotify
  asks -16 for ads; a hotter file is turned down and loses range
  [S111].
- Passing the WAV peak check and shipping an MP3: the encoded true
  peak decides [judgment].
- Sending one 30-second file to a 20-second slot: cut, do not speed.

## Advanced methods
1. **Master once, deliver many.** Keep a mix at -16 LUFS integrated with
   true peak below -2.0 dBTP for Spotify; derive the Amazon version at
   -14 dBFS RMS and -0.2 dBFS peak from the stems, not by gain.
2. **Script to length.** Count words, not seconds: 65 words for 30
   seconds is the ceiling; Arabic runs at a different words-per-second
   rate, so time the generated voice [judgment].
3. **Encoded peak check.** Export the delivered MP3 and re-measure true
   peak on the encoded file with a BS.1770 meter.
4. **Companion image.** Build a 1:1 image at 600 x 600 minimum under 200
   KB with the offer in 4 words.

## Choosing
- Spotify Free tier listeners in the UAE: 30-second audio with a 1:1
  companion. Not a 60-second spot.
- Podcast host-read: use the podcast creative guide and the CTA card.
- Alexa or Twitch: the Amazon spec (10 to 60 seconds; Twitch 12 to 15
  or 27 to 30).
- Gulf radio or Anghami: the client asks in writing for the
  specification first.

## Traps
- Mastering at -14 LUFS for Spotify ads.
- Shipping a hot WAV as an MP3 and failing the true-peak check.
- Treating the Canvas 200 KB limit as certain; confirm.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14479]
[S111] [S112] [S92].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
