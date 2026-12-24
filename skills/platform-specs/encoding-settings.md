# Encoding settings: bit rate, keyframes, frame rate

Verified: 2026-12-14

Settles three choices an output needs after its size is fixed by the
[delivery ceilings](delivery-ceilings.md). A master here is a
high-quality intermediate; each destination file is encoded from it
with that destination's settings. Encoding is cheap beside rendering
or generating, so per-destination encodes do not break the rule of
one master.

## Re-read 2026-12-14 [S14487]
YouTube's recommended encoding page opened with its tables folded, so
only the headings read: container MP4, audio AAC-LC, Opus or Eclipsa
Audio (Eclipsa Audio is new to this file), video H.264. The bit-rate
table stays as read on 2026-12-06. Instagram's Graph API page (25 Mbps
video, 128 kbps audio, closed GOP, 48 kHz maximum audio) and the Reels
API page for Facebook (closed GOP of 2 to 5 seconds, fixed frame rate)
were read again and match.

## 1. What each bit-rate figure is

Three kinds. A cap is a stated maximum. A target is a recommended
figure. A floor is a stated minimum. No page read says what happens
above a cap, so treat a cap as a refusal risk [judgment].

| Figure | Kind | Source |
|---|---|---|
| Instagram API video 25 Mbps | cap | [S38] |
| Instagram API audio 128 kbps | target | [S38] |
| X help page 25 Mbps (not re-read; bot check) | cap | [S29] |
| X API 5 Mbps (min, 720p) | target | [S81] |
| X table 2 Mbps at 720p | target | [S81] |
| LinkedIn 192 kbps to 30 Mbps | floor, cap | [S82] |
| TikTok ad video 516 kbps | floor | [S35] |
| Meta Reels ad audio 128 kbps | floor | [S12] |
| Facebook Reels audio 128 kbps | floor | [S41] |
| YouTube video, per size | target | [S44] |
| YouTube audio 384 kbps stereo | target | [S44] |
| Worked table 8 Mbps, 384 kbps | target | [S44] |

Notes on the table:
- YouTube calls its bit rates recommendations and says no bit rate
  limit is required [S44]. X calls its table a recommendation, not a
  requirement, and says all uploads are processed [S81]. Neither is
  a cap.
- X gives two recommendations that differ (5 Mbps minimum, 2 Mbps
  in the table) [S81]. Use the higher.
- A floor is a stated minimum, but below it a platform may accept the
  file and show it poorly: a floor is a quality line, not a gate
  [judgment].
- Facebook publishes no video bit rate for Reels or ads [S41][S79].

### What to export at when only a cap is published
1. Look for a target for the same platform. If one exists, use it.
   Done when the figure has a target tag.
2. If not, use the YouTube target for the same pixel count and frame
   rate as a stand-in: the one published per-size H.264 table
   [S44][judgment]. A 1080 x 1920 file is the 1080p row: 8 Mbps at
   30 fps, 12 Mbps at 60 fps.
3. Keep the result under the cap. Instagram's cap of 25 Mbps leaves
   wide room above 8 Mbps [S38].
4. Test once: encode at the stand-in and at 1.5 times it, view both
   on a phone after upload; keep the lower if they look the same.
   Record the result in the refresh log.
5. Where a floor and a cap both apply (LinkedIn), stay inside both.

## 2. Keyframe interval

Rules found, by destination:
- YouTube: closed GOP, GOP of half the frame rate [S44]. That is
  15 frames at 30 fps, 0.5 seconds. It is a recommendation, and
  YouTube converts every upload anyway [S77].
- Facebook Reels, API: closed GOP of 2 to 5 seconds [S41]. The help
  page for export gives no interval [S79].
- Instagram, API: closed GOP; no interval given [S38].
- X: must not have an open GOP; no interval given [S81].
- TikTok, LinkedIn video, Snapchat, Pinterest: no keyframe rule found
  on a page read [unverified].
- LinkedIn Live asks for a key frame every 2 seconds; that is for
  live encoders, not file uploads [unverified for uploads].

GOP by destination, for every delivery spec (re-read 2026-12-14):
- YouTube: closed, half the frame rate; 15 frames at 30 fps, 12 or 13
  at 25 fps [S30005].
- Facebook Reels: closed, 2 to 5 seconds [S30014]; set 2 s.
- Instagram: closed, no interval [S38]; set 2 s [judgment].
- X: no open GOP, no interval [S16601]; set 2 s closed [judgment].
- TikTok, LinkedIn video, Snapchat, Pinterest: nothing published;
  set 2 s closed [judgment, unverified].

Which wins when one master serves several destinations:
1. Closed GOP for every destination. It is required or advised on
   all four that state a rule.
2. If Facebook Reels is a destination, set 2 seconds: 60 frames at
   30, 50 at 25, 120 at 60. It is the only stated range, and the
   YouTube half-rate rule is below its 2-second floor [S41][S44].
3. A single 2-second file also serves Instagram, X, TikTok, LinkedIn
   and Snapchat. YouTube accepts it and re-encodes [S77][judgment].
4. If the piece is long-form for YouTube first and Facebook is not a
   destination, encode the YouTube file at half the frame rate
   [S44].
5. If both matter, make two encodes from the intermediate: GOP of 2
   seconds for Facebook, half the frame rate for YouTube. Do not
   render twice.
Done when each destination file states its GOP in the hand-off.

## 2b. Recorded footage: keep the native frame rate

Rule: encode and upload at the rate the footage was recorded. Change
it only when the destination rejects it, and then change once, at the
final export, never converting a delivered file [S37230].

Accepted rates, read 2026-12-14 (ranges are inclusive):
- YouTube: any rate. The page says to keep the recorded rate; 24, 25,
  30, 48, 50 and 60 are named as common; deinterlace interlaced
  sources (1080i60 becomes 1080p30) [S37230].
- Instagram Reels and Stories by API: 23 to 60 FPS [S37231]. The Help
  Center says a Reel "should have a minimum frame rate of 30 FPS" and
  720 pixels [S37232]. Both are primary and differ. The API figure
  decides whether a file is accepted when published by API; the Help
  Center figure is guidance for in-app upload, written "should". A 24
  or 25 fps source therefore publishes by API, and in the app may be
  re-timed or look less smooth: test one clip before a campaign.
- Facebook Reels by API: 24 to 60 FPS, fixed frame rate; error 1363129
  outside it [S37233].
- TikTok: 23 to 60 FPS [S39]. X: 40 or less [S29]; 30 recommended
  [S16601]. Threads video: 23 to 60 [S36].
- LinkedIn organic video: 10 to 60 FPS [S21]. LinkedIn video ads: less
  than 30 FPS [S37235]; a 30 fps source needs a 29.97 or lower export
  for the ad file.
- Broadcast (UAE TV, venue playout): the playout house's sheet decides;
  25 is typical [judgment].

Case: a 25 fps interview recorded in Dubai goes to YouTube, Reels and a
LinkedIn ad. YouTube: 25 as shot. Reels by API: 25 is inside 23 to 60.
LinkedIn ad: 25 is under 30, so no change. Nothing is converted.
Case: a 50 fps clip for the LinkedIn ad. 50 is over the limit, so
export that one file at 25 (an exact halving), and keep 50 elsewhere.

## 2c. Conform a variable or non-standard frame rate

Applies when a file is outside a destination's range (Reels and Story
video by API: 23 to 60 FPS [S39400]) or is variable frame rate (a phone
screen recording, a screen capture, a game clip).

1. Read the rate: `ffprobe -show_streams` gives `r_frame_rate` and
   `avg_frame_rate`; they differ in a variable file.
2. Conform to a constant rate once, at the final export. Never repeat
   frames to reach a rate (settled): a source under the target gets true
   in-between frames, or the take is refused. FFmpeg's `fps` filter will
   "Convert the video to specified constant frame rate by duplicating or
   dropping" frames [S39418], and `-fps_mode cfr` says "Frames will be
   duplicated and dropped to achieve exactly the requested constant frame
   rate" [S39419], so use them only to drop. Example for a 15 fps source
   that must be 30: `ffmpeg -i in.mp4 -vf minterpolate=fps=30 -c:v
   libx264 -c:a copy out.mp4`, then check the joins by eye tool.
3. Choose the target: the nearest accepted rate that divides cleanly
   (120 to 60 drops every second frame). A draft preview for review only
   is outside this rule.
4. A file already inside the range and constant needs no conforming;
   a re-mux (`-c copy`) changes the container only, never the rate.
   Remove edit lists in the same pass (see the Reel container rules in
   [Instagram](organic/instagram.md)).

Steps 1, 3 and 4 are the pack's method [judgment]. Done when
`ffprobe` shows equal `r_frame_rate` and `avg_frame_rate` and
the rate is inside the range. Moving a delivered file again compounds
loss (rule in section 2b).

## 3. Frame rate of a piece drawn in code

No camera means no recorded rate to keep; the platforms' advice to
keep the recorded rate does not apply [S44]. Choose per destination.

Published rules:
- Instagram Reels: at least 30 fps in the app guidance [S7][S37232];
  23 to 60 on the API [S38][S37231].
- Facebook: 30 fps or lower on the export page [S79]; 24 to 60 on the
  Reels API [S41].
- YouTube: keep the recorded rate; 24, 25, 30, 48, 50 and 60 are
  common [S44].
- X: 40 maximum [S29]; 30 recommended [S81].
- LinkedIn: 10 to 60 for posts [S82]; under 30 for ads [S26].
- TikTok: 23 to 60 on the API [S39].
- Meta Reels ads: a fixed frame rate [S12].

Choose by reason:
1. 30 fps is the default for social motion, 24 for a cinematic film;
   30 to 60 other motion. 30 meets Instagram's 30 minimum,
   Facebook's 30 or lower, and X's recommendation [S7][S79][S81].
   Done when each file's rate is stated; for footage keep the recorded
   rate (section 2b).
2. 24 fps gives a film cadence; the API accepts it on Instagram
   (23 to 60) but the Help Center advises 30 or more [S37231][S37232].
   For a piece drawn in code, prefer 30 where Instagram is a
   destination [judgment].
3. 25 fps: UAE television was PAL, 625 lines and 50 fields a second,
   which is 25 frames [S85]. Digital terrestrial TV in the UAE moved
   to DVB-T and DVB-T2 [S85]. That current UAE broadcast keeps 25 fps
   is [judgment]; no page read states it. We make no broadcast master;
   render 25 only where a station's own sheet asks for it, for that
   file only. A venue screen takes 30 or more (24 if cinematic).
4. 60 fps only for fast motion in code: long scrolls, camera-like
   pans, smooth UI. It doubles rendered frames and, on YouTube, the
   bit rate: 12 against 8 Mbps at 1080p [S44]. LinkedIn ads ask for
   under 30 and Facebook for 30 or lower [S26][S79]. Use 60 for
   YouTube, TikTok or Instagram only [judgment].
5. LinkedIn ad: render 30 and conform to 29.97 for the ad file, which
   is under 30 [S26][judgment]; rendering 25 breaks the Instagram
   minimum.
6. One render rate per file, never converted afterwards. Converting
   30 to 25 drops or blends frames and judders; render natively at 25
   for the TV file [judgment].
Done when each destination file has a stated rate and the reason.

## Choosing
- Social-only piece, 1080 x 1920, 30 fps: one master at about 10 to 12
  Mbps H.264, closed GOP at 2 seconds, AAC 128 kbps at 48 kHz; cut
  each destination from it.
- YouTube-first film: encode at the YouTube table for the pixel count
  and frame rate, GOP at half the frame rate; derive social cuts.
- A television station: its own sheet's rate and bit rate, for its
  file only.
- LinkedIn ad: under 30 fps; encode a separate file.

## Traps
- Exporting a film above 1080p.
- Converting 30 to 25 afterwards.
- Variable GOP from a default exporter; set it closed.
- Letting audio sample rate float above 48 kHz.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14487]
[S38] [S81] [S82] [S35] [S12] [S41] [S44] [S77] [S7] [S26] [S39] [S85].
Not readable today (bot check, script-only page or empty): [S29] [S79]. Lines
resting only on them keep the earlier dated reading and are [unverified] until
a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
