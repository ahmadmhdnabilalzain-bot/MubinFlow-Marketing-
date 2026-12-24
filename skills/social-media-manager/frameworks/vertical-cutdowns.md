# Vertical cut: lengths, safe areas, Story caption, conform

Verified: 2026-12-14. Read when a shot plan, a cut-down plan, a Reels
or Story upload, or a frame-rate question comes up. Facts below that
belong to the platform files are linked, not copied.

## Placement table (9:16 master 1080 x 1920)

- Instagram Reel (API): 3 s to 15 min [S39600]. Safe: top 14%,
  bottom 35%, sides 6%.
- Instagram Story video (API): 3 s to 60 s [S39600]. Same margins.
- Facebook Reel as a Page Story: 60 s or less. Same margins.
- TikTok: 3 min for every creator. Safe: TikTok's files, RTL set.
- YouTube Shorts: up to 3 min. Safe area: not published
  [unverified].
- Snapchat web upload: 5 s minimum. Keep top and bottom 150 px clear.

- Meta publishes the safe zone for ads only; for organic reuse the
  margins and confirm in the preview. Pixels at 1080 x 1920: top 269,
  bottom 672, sides 65 each [judgment]. See
  [Instagram specs](../../platform-specs/organic/instagram.md),
  [TikTok](../../platform-specs/organic/tiktok.md),
  [Facebook](../../platform-specs/organic/facebook.md),
  [YouTube](../../platform-specs/organic/youtube.md),
  [Snapchat](../../platform-specs/organic/snapchat.md).

## Shot-plan checks for a vertical cut

1. Name every placement the calendar buys for this film.
2. For each placement write the cut-down length (seconds) from the
   table. Done when no length is outside any placement's range.
3. Write the safe area for each placement as a pixel box on the
   master canvas. Done when a text line, logo and button is listed
   inside its box, or marked as cut.
4. Shot list: every shot that carries a claim, face or logo keeps
   that subject inside the box of the strictest placement.
5. Arabic and English lines: check the box mirrored for right to left
   text; a caption sits in the same box in both languages.
6. Cover per Reel placement: a `cover_url` image designed for the grid
   square and the Reels tab, not only a `thumb_offset`. Done when
   each Reel has a named cover file or the plan lists the gap.
7. Frame rate: probe the source and apply the conform rule below
   before any cut-down is exported.

Worked case, a juice bar, 40 s master, 1080 x 1920, Reel, Story and
TikTok bought. Cut-downs: 40 s master (all fit: Reel 3 s to 15 min,
Story 3 to 60 s, TikTok up to 3 min); 15 s for the Reel
and the Story; 8 s for a Story card. Safe box: x 65 to 1015, y 269
to 1248, so 950 x 979 px (1920 minus 672 is 1248). The price line at
y 1500 sits in the bottom 35%: move it to y 1100 or cut it from the
Reel. The 8 s cut-down is longer than 3 s, so Story accepts it.

## Reel cover: set `cover_url` for the crop [S40902]

A Reel shows in the profile grid and the feed in different crops.
`thumb_offset` only picks a frame (milliseconds, default 0, the first
frame), which may be mid-motion or carry text outside the crop. When
the cover must suit those crops, set `cover_url`, an image designed
for the crop (JPEG up to 8 MB; middle 1:1 for the grid, middle 9:16
for the Reels tab; see the
[Instagram specs](../../platform-specs/organic/instagram.md)).
"If you specify both cover_url and thumb_offset, we use cover_url and
ignore thumb_offset." Sending both is harmless but the offset does
nothing. Issue to list: a plan that buys a Reel and names no cover
image, or only a frame offset, where the client approved a designed
cover. Check the safe box (step 3) for the cover too: the face, logo
and title stay inside the middle square.

## Story caption through the API

A caption sent by API is valid. Instagram changelog, 20 October 2026,
"Captions on stories published through the Content Publishing API":
"A caption set when creating a story container now appears on the
published story as a caption from your app user's account." Applies
to all versions [S40400]. Rule: set `caption` on the Story container
when a caption is wanted; do not treat it as a fault. The `/media`
reference gives `caption` a maximum of 2200 characters, 30 hashtags
and 20 @ tags [S39600]; an Instagram post takes 5 hashtags at most
[S156]. Words that belong to the design are still
burned into the frame inside the safe box. Our publishing route sends
no Story caption, so do not promise one. Shared API detail: the
[Instagram specs](../../platform-specs/organic/instagram.md) Story
caption entry.

## Conform for Reels (frame rate and container)

API rule: Reel and Story video "Frame rate: 23-60 FPS" and
"Container: MOV or MP4 (MPEG-4 Part 14), no edit lists, moov atom at
the front of the file" [S39600]. The help page says reels "should
have a minimum frame rate of 30 FPS" [S39601]. The two disagree; the
API reference governs a scheduled post, the help page an in-app
upload. Keep the recorded rate inside the range (see
[frame rate](../../ffmpeg/frame-rate-conversion.md)).

1. Probe: `ffprobe -v error -select_streams v:0 -show_entries
   stream=r_frame_rate,avg_frame_rate -of csv=p=0 in.mp4`.
2. The two numbers differ: variable rate. Re-encode with
   `-vf fps=N -fps_mode cfr`. Re-mux cannot fix it.
3. Rate is 23 to 60 and constant, container wrong (edit list, index
   at the end): re-mux with `-c copy -use_editlist 0 -movflags
   +faststart`; no pixel is touched [S39602]. If the file has
   B-frames this shifts the start by one gap (0.08 s on a 25 fps
   bench); re-encode once with `-bf 0` first, then re-mux.
4. Rate under 23: true in-between frames (`minterpolate`) or refuse the
   take; never repeated frames. Over 60: `fps` drops frames down (120 to
   60 drops every second). Pick the nearest rate inside 23 to 60.
5. Count frames after: 10 s at 30 fps is 300.

Worked case: a 15 fps, 2 s clip, draft preview only: `-vf fps=30`,
bench read 30 frames at 15 fps, 60 at 30 fps; never delivered (5ai). A
120 fps clip of 2 s: 240 frames, `fps=60` gives 120.
