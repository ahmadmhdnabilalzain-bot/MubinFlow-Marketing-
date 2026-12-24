# Amazon ads: sponsored, display, video, streaming TV and audio

Verified: 2026-12-14

Amazon publishes specs per product on its ad-specs pages. UAE is
listed as a locale for the Sponsored Brands video page [S93]. Check
the locale list on each page before you build, because some features
are US only [S89]. Policy and claims: [compliance](../../compliance/SKILL.md).

## Re-read 2026-12-14 [S14477]
Amazon's Sponsored Brands video page (6 to 45 seconds; 1280 x 720, 1920 x
1080 or 3840 x 2160; 500 MB; 1 Mbps minimum with 4 Mbps
recommended), audio ads page (10 to 60 seconds; 192 kbps; RMS -14 dBFS,
peak -0.2 dBFS; companion 1024 x 1024; headline 19 characters), online
video page and the responsive eCommerce page (up to 20 ASINs; video
responsive creative US only as of June 2026) were read again and match.

## Sponsored Brands video [S93]

- Length 6 to 45 seconds; 20 seconds or less is highly recommended.
- Dimensions 1280 x 720, 1920 x 1080 or 3840 x 2160 (make 1920 x
  1080; no 4K film); 16:9 only,
  square pixels. MP4 or MOV; 500 MB or less.
- Codec H.264 or H.265, Main or Baseline profile; progressive.
- Frame rate 23.976, 23.98, 24, 25, 29.97, 29.98 or 30 fps.
- Video bit rate: minimum 1 Mbps, 4 Mbps or higher recommended.
- Audio: PCM, AAC or MP3; stereo or mono; minimum 96 kbps and 44.1 kHz.
- Keep text and key items out of the lower right corner (safe-area
  template on the page). No letterbox or pillarbox bars.
- The video must match the marketplace language: on-screen text or
  voice-over in that language [S93]. For the UAE, check the page for
  the Arabic and English rule before you build the languages the order
  names [unverified].
- Sponsored Brands and Sponsored Products image and headline limits
  were not on a page that loaded on 2026-12-10: confirm them in the
  campaign builder [unverified].

## Responsive eCommerce creative (display) [S89]

- One creative; Amazon builds every size. Up to 20 ASINs per creative.
- Optional brand logo: 600 px minimum width, 100 px minimum height,
  1,000 KB maximum; JPG, GIF or PNG.
- Headline 50 characters maximum; disclaimer 60 characters maximum.
  No price or saving claims, no exclamation marks, no "best" claims.
- Custom images for responsive sizing: square 1200 x 1200, tall
  900 x 1600, wide 1200 x 628. No text, logos, calls to action,
  white or transparent backgrounds. Cropping tool: 600 x 600 minimum,
  5 MB maximum. There is no safe zone; Amazon uses the images as
  they are.
- Static files JPEG or PNG. Video in this format: MP4, 16:9, 500 MB,
  and on the page's June 2026 note available in the US only.
- Sizes offered: 300x250, 336x280, 728x90, 300x600, 160x600, 970x250,
  320x50, 300x50, 320x480, 1920x1200, 1920x1080, 414x125.
- AI optimisation is opt-in per ad. Amazon states an average click
  rate lift of 14 percent from an internal 2025 study; treat as a
  vendor claim [S89].

## Amazon DSP display, uploaded creative

- Desktop (creative size, weight): 300x250, 728x90, 160x600 and
  300x600 at 200 KB for HTML or 40 to 50 KB for static; billboard
  970 x 250 needs a 1940 x 500 file at 200 KB; JPG or PNG-8 [S94].
- Mobile: 320x50 needs a 640 x 100 file, 50 KB; 300x250 needs
  600 x 500, 40 KB; 728x90 needs 1456 x 180, 200 KB; 414x125 needs
  828 x 250, 200 KB. Rich media is third-party served only, 100 KB
  for 320x50 and 200 KB for the rest [S95].

## Online video and streaming TV (DSP)

- Online video: 6 to 120 seconds; recommended exactly 6, 15, 20, 30
  or 60. 16:9 minimum 1920 x 1080 (640 x 360 third-party served);
  9:16 only on Twitch and Amazon Publisher Direct. Minimum 4 Mbps,
  8 Mbps recommended. 500 MB site served. 23.976 recommended.
  H.264, MPEG-2 or MPEG-4 with AAC; 192 kbps audio; 44.1 or 48 kHz.
  Tags: inline VAST 2.0 or 3.0; no VPAID or wrapper tags [S90].
- Streaming TV: full screen, non-skippable; 16:9 at 1920 x 1080;
  500 MB; minimum 15 Mbps for Prime Video and 8 Mbps elsewhere,
  50 Mbps recommended for Prime Video; constant frame rate [S91].
  Lengths on Prime Video: 15, 30, 45 and 60 seconds in the US and
  Canada. Read 2026-12-14 [S16617]: the page's locale list names
  UAE and says supply source availability varies by locale; it gives no
  UAE length row, so the client confirms lengths and Prime Video inventory
  with its account team [unverified]. Third-party
  exchange inventory takes any length at the publisher's discretion.

## Audio ads [S92]

- Length 10 to 60 seconds; 3 MB maximum; WAV, MP3 or OGG.
- Volume: at least 192 kbps, RMS normalised to -14 dBFS, peak
  normalised to -0.2 dBFS. Master to this, not to the music-service
  loudness figure.
- Companion image 1024 x 1024 required, 300 x 250 optional; 750 KB;
  JPEG, JPG or PNG. Headline 19 characters including the brand.
- For Twitch, durations :12 to :15 or :27 to :30.
- No reference to click-through actions on smart speakers.

## When the standard move is wrong

- Reusing the streaming TV file for online video wastes bit rate;
  Prime Video wants 15 Mbps or more, online video only 4 [S90][S91].
- Exporting the 970 x 250 billboard at 1x fails the 2x rule [S94].
- Putting a price in a display headline gets the ad rejected [S89].

## Advanced methods
1. **Hook in two seconds.** Sponsored Brands video plays muted in
   search; put the product and one text line in the first two
   seconds and burn in captions [judgment].
2. **Loudness for audio.** Master at -14 dBFS RMS and -0.2 dBFS peak;
   check with a meter, not by ear.
3. **Streaming TV file.** Encode a 15 Mbps or higher file at 1920 x
   1080 constant frame rate; keep 50 Mbps for Prime Video buys [S91].
4. **Display size matrix.** Build 2x files for retina sizes (for
   example a 970 x 250 billboard as 1940 x 500).

## Choosing
- Seller in Brand Registry, search ads: Sponsored Brands video at 15
  to 20 seconds. Not 45 seconds.
- Brand with TV-style creative: streaming TV only with the 15 Mbps
  file and a budget that fits.
- Many products: responsive eCommerce creative with up to 20 ASINs
  where the feature is available in the UAE; check locale first.
- Voice-first audience: audio ads at 10 to 30 seconds.

## Traps
- Prices, saving claims or exclamation marks in display headlines.
- Safe area ignored in the lower right of video.
- Assuming a US-only feature is available in the UAE.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S93] [S89]
[S14477] [S94] [S95] [S90] [S91] [S92].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
