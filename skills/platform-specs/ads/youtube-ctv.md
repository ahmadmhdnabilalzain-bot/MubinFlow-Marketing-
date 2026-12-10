# YouTube and connected TV

Verified: 2026-12-10 (video spec page re-read)

For Google Ads text and image limits see [Google ads](google-ads.md).
For Amazon streaming TV see [Amazon ads](amazon-ads.md).

## YouTube video ads: file [S107]

- Resolution: 1920 x 1080 (horizontal), 1080 x 1920 (vertical),
  1080 x 1080 (square) recommended. Minimum 1280 x 720, 720 x 1280,
  480 x 480. SD is accepted but not recommended [S107].
- Ratios 16:9, 9:16, 1:1; also accepted 4:3, 2:3, 4:5 [S107].
- Recommended file format MPG (MPEG-2 or MPEG-4); also MP4, MOV, AVI,
  WMV, FLV, WebM, ProRes, DNxHR, CineForm, HEVC. 256 GB or less.
  Audio-only files are not accepted [S107][S108].
- Video thumbnails and companion banners: thumbnail 1280 x 720
  recommended, 1280 x 640 minimum; JPG, GIF or PNG [S107].
- Resolutions for playback at 16:9: 1080p, 1440p, 2160p and others
  listed on the YouTube Help page [S109].

## Video ad lengths [S19][S108]

- Skippable in-stream: skippable after 5 seconds; no maximum;
  under 3 minutes recommended.
- Non-skippable in-stream: 60 seconds or less; on CTV the specs group
  16 to 30 seconds.
- Bumper: 5 to 6 seconds.
- In-feed video: a thumbnail, headline of 2 lines at 40 characters
  per line, description of 2 lines at 35 characters per line [S108].
- Masthead: headline 40, description 60, call to action 15
  characters; video 16:9, 1920 x 1080, any length [S108].
- Recommended length for video action and reach: 15 seconds [S108].

- Companion banner: 5:1, 300 x 60, JPG, GIF or PNG under 150 KB;
  desktop only. Thumbnails under 2 MB for video [S822].
- Video reach campaigns: Efficient Reach composition takes horizontal
  15 s, bumper 6 s, vertical 6 to 60 s for Shorts, square 6 to 60 s;
  Target Frequency composition takes horizontal 16:9 only [S822].
- Shoppable connected TV and the immersive Masthead were announced in
  2025; check availability in the UAE before quoting [S809]
  [unverified].

## Connected TV (programmatic, Display and Video 360) [S110]

- Tag VAST 2.0 recommended; VAST 3.0 and 4.0 supported; no VPAID,
  MRAID or tag wrapping on most devices. Non-skippable.
- MP4 only (FLV and WebM not supported); SSL compliant.
- At least one MP4 at 15 Mbps or more. Mezzanine file 15,000 to
  30,000 kbps; 1080p high quality 2,500 to 3,500 kbps; 720p 1,500 to
  2,500; standard 700 to 1,500; low 500 to 700.
- Audio 192 kbps, 48 kHz. Frame rate 23.98 or 29.97 (25 fps in PAL
  countries); duplicate frames not allowed.
- Some publishers approve each creative before bidding (Netflix,
  Disney, Freewheel deals). Budget extra days [S110].
- YouTube inventory has separate CTV specs inside Display and Video
  360 line items [S110].

## Safe zones

- Google publishes a universal safe-zone picture for video ads. Keep
  text and logos inside it for vertical placements; do not copy
  another network's zone [S107]. Pixel margins sit in the picture
  only [unverified].

## When the standard move is wrong

- Exporting the Reel for YouTube Shorts ads at 4:5: use 9:16 [S107].
- Sending one 8 Mbps file to every CTV buy: the 15 Mbps asset is the
  floor for Amazon and Google CTV [S91][S110].
- Counting on Arabic text in headlines: two lines at 40 characters
  may wrap; keep 10 percent spare [judgment].
