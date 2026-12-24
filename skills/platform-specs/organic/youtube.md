# YouTube: video, Shorts, thumbnails, channel art

Verified: 2026-12-14

Map: long Shorts, claims and music, from "Shorts"; colour and audio
layout, from "Recommended encoding"; API caps, default privacy and
unverified projects, from "Upload API".

## Upload limits [S43]
- Default length: 15 minutes; a verified Google Account can upload
  longer.
- Maximum file: 256 GB or 12 hours, whichever is less.
- Use an up-to-date browser for files over 20 GB.

## Recommended encoding [S44]
- Container MP4 with no edit lists and the moov atom at the front.
- Video H.264, progressive, High profile, closed GOP at half the
  frame rate, 4:2:0.
- Audio AAC-LC (or Opus), stereo, 48 kHz.
- Keep the recorded frame rate (24, 25, 30, 48, 50 or 60);
  deinterlace first.
- Keyframe interval for YouTube: closed GOP of half the frame rate,
  so 15 frames at 30 fps, 12 or 13 at 25 fps [S30005]. State it in
  every YouTube delivery table.
- Audio channels: stereo, or stereo plus 5.1, or stereo plus
  Eclipsa Audio. A file with both stereo and 5.1 is allowed; the
  page does not say which one a viewer's device is given, so master
  the stereo mix as the one that must work and treat 5.1 as extra
  [S30005][judgment]. Audio bitrate guide: mono 128 kbps, stereo
  384 kbps, 5.1 512 kbps [S30005].
- Colour space for SDR: BT.709 is the standard [S30005]. YouTube
  maps near-identical spaces to one (BT.601 and BT.709 transfer are
  treated alike) and assumes BT.709 when transfer, matrix or
  primaries are unspecified. A file that mixes BT.601 and BT.709
  primaries and matrix has the matrix override the primaries; a file
  with one of them unspecified takes the specified one. Any other
  space, such as BT.2020 without an HDR transfer, is converted to
  BT.709 at 8 bits, and full range is converted to limited range
  [S30005]. An RGB matrix is not recommended: it is first treated
  as unspecified and then inferred from the primaries, and sRGB
  transfer becomes BT.709 transfer [S30005]. Tag every SDR file
  BT.709 limited range at export so nothing is guessed.
- SDR bitrates at standard frame rates: 1080p 8 Mbps, 1440p 16 Mbps,
  4K 35 to 45 Mbps, 720p 5 Mbps. High frame rates: 1080p 12 Mbps,
  4K 53 to 68 Mbps.

## Shorts [S45]
- Re-read 2026-12-14: Shorts up to 3 minutes; since 2025-03-31 a
  view counts at start or replay, with "Engaged views" kept as the
  old metric and the basis for Partner Programme eligibility [S45].
- Vertical videos up to 3 minutes; maximum resolution 1080p when
  uploading a Short.
- Shorts over one minute that carry a copyright claim of any type,
  manual claims included, are blocked everywhere on YouTube: not
  playable, not recommended, not monetised, with no strike or
  channel penalty. They return once the claim is removed or won on
  dispute. A Short of one minute or less has no such block
  [S30003][S30004]. Plan a 61-to-180 second Short with cleared
  music only.
- Approved-music route for a Short over one minute: music from the
  Shorts Audio Library chosen in YouTube's own tools, or royalty-free
  tracks from the YouTube Audio Library in Studio, which get no
  Content ID claim [S30003]. Library length limits as published,
  for a 3 minute Short: most songs allow up to 90 seconds of music;
  some allow only 60 or 30. The pages give no table for shorter
  Shorts [unverified]. Choosing the audio in the app shows the
  seconds it covers [S30003][S30004]. A 180-second Short with a
  90-second track has music for half of it: plan a second cleared
  track or silence for the rest. Music baked into the uploaded file
  is not covered by this route [judgment].
- An artist channel linked to a label can have a first-party claim
  on a 1 to 3 minute Short that uses the label's music; the label
  releases it [S30003].
- Master at 1080 x 1920 (9:16); the platform recommends 9:16 for
  Shorts thumbnails [S2].

## Thumbnails [S2]
- Videos: 3840 x 2160 recommended by YouTube, 640 px minimum width;
  16:9. Make 1920 x 1080 unless the client's brief asks for 4K.
- Shorts: 2160 x 3840 recommended by YouTube, 640 px minimum height;
  9:16. Make 1080 x 1920 unless the client's brief asks for 4K.
- Podcast playlists: 1:1.
- JPG or PNG; up to 50 MB on desktop, 10 MB for podcast on mobile.
- A vertical video with a 16:9 custom thumbnail is replaced by an
  auto-generated 4:5 thumbnail on the home, explore and
  subscription pages, so design vertical content with a 9:16 cover.

## Upload API [S30006][S30007][S30008][S30009]
- Default privacy: when `status.privacyStatus` is omitted, the
  upload is public [S30006]. A scheduler must send `private` or
  `unlisted` for a draft, a test or an approval step.
- Unverified API projects: the developer guide says videos from an
  unverified project are not restricted to private and need no
  compliance audit to go public or unlisted [S30009]. Use private or
  unlisted for tests anyway. A video locked as private for a
  policy breach, including an upload through an unverified API
  service, cannot be appealed: re-upload through a verified service
  or the app or site [S30010].
- Thumbnail file: up to 50 MiB (2 MiB for the Movies category),
  JPEG or PNG; over 50 MiB fails with 413; for a Short, set it only
  after processing has succeeded or it may not apply [S30007].
- Caption file: up to 20 MiB, with timing in the file; the `name`
  is up to 150 UTF-8 bytes (Arabic letters take two bytes each, so
  about 75 letters); between 20 and 100 MiB fails with 503 and over
  100 MiB with 413 [S30008].
- Upload quota: 1 unit a call from a separate upload bucket, with
  100 uploads a day and 100 a minute per project by default
  [S30006]. This replaces the unverified "100 uploads a day" in
  the API limits file.

## Channel branding [S42]
- Profile picture: JPG, GIF, BMP or PNG, up to 15 MB, renders at
  98 x 98 px, shown as a circle.
- Banner: 2048 x 1152 minimum, 16:9, 6 MB or less; 2560 x 1440 is
  recommended for TV [S42].
- Safe area for text and logos: 1235 x 338 px at the minimum size
  [S42].
- No shadows, borders or frames added to the banner [S42].

## Failure modes
- A logo placed outside the 1235 x 338 safe area is cut on phones
  and desktop [S42].
- A 4K file at 8 Mbps looks soft; use the 4K bitrate [S44].

## Reading note for 2026-12-14 [S14409]
Google's help pages now fold the size tables behind headings that a
text render does not open. The figures above for thumbnails, encoding
bitrates and banner are kept from the 2026-12-06 reading and are not
confirmed again today; the upload limits (15 minutes, 256 GB or 12
hours) and the Shorts text were re-read and match.

## Traps
- A thumbnail upload needs a verified account; the control is missing
  for new channels, which looks like a bug [S2].
- A custom Shorts thumbnail is recommended at 9:16; what happens to a
  16:9 file is not stated, so supply 9:16 [S2].
- Uploading 4K at 1080p bitrate is the commonest quality loss; set
  the bitrate from the table above [S44].
- Reusing a 16:9 ad as a Short loses the sides; re-frame, do not
  scale [judgment].

## Choosing
- A 45-second recipe teaser: Short, 1080 x 1920, 9:16. Not a 16:9
  upload; it will not enter the Shorts shelf.
- A 12-minute explainer with Arabic subtitles: standard upload,
  1080p at 8 Mbps, custom 16:9 thumbnail with a face and under six
  words [judgment]. Add subtitles as a track, not burned in, so
  captions can be edited.
- A product film for a showroom screen: 1080p (films are never 4K);
  deliver the file through the client, not YouTube, if it will play
  offline [judgment].
- Music or sports clip with licensed content: expect a claim at
  upload; check in Studio before the launch date [judgment].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S43] [S44]
[S45] [S2] [S42] [S14409].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
