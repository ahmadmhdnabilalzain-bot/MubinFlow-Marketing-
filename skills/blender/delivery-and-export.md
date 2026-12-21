# Delivery and export

Verified: 2026-12-10 (Blender 5.3).

Read for: setting codec, container, bit depth, colour tags and audio
for a delivery, and the checks on the file. Destination ceilings and
specs are in [platform-specs](../platform-specs/SKILL.md); loudness in
[video-editing](../video-editing/SKILL.md) `loudness-standards.md`.

Fits: setting codec, container, bit depth, colour tags and audio for a
delivery, and the checks on the file.

Not for: destination ceilings and specs (platform-specs) or loudness (video-
editing `loudness-standards.md`).

## The path

1. Render picture to an **image sequence** (OpenEXR for graded
   masters, PNG for 8-bit work) or a mezzanine such as ProRes; a movie
   file that fails midway can be unplayable [S11].
2. Encode deliverables from that master. Trying another encode takes
   minutes where a re-render takes hours [S11].
3. Never re-encode a lossy delivery file for more work; lossy is for
   the end [S11].
4. Mux the final audio on (sound-in-blender.md).

## Settings reference (Output properties, Encoding)

- **Container and codec**: must be compatible; some codecs need
  even dimensions [S11].
- **Bit depth**: 8 (256 levels); 10 for H.264, H.265, AV1; 12 for
  H.265 and AV1 [S11].
- **ProRes** profiles: 422 Proxy, LT, 422, HQ, 4444, 4444 XQ; 4444
  carries alpha; HQ for broadcast and high-end post [S11].
- **CRF**: 0 to 51 for H.264, H.265 and AV1; lower is better and
  larger; 0 is lossless; the allowed range depends on the codec
  [S11].
- **Encoding speed**: slower gives smaller files at the same
  quality [S11].
- **Keyframe interval** (GOP): 0 means intra only; higher gives
  smaller files that need stronger players [S11].
- **Max B-frames**: allows B-frames [S11].
- **Autosplit**: splits output after 2 GiB; turn it off for a single
  deliverable and on only when a tool needs it [S11].
- **Audio**: codec, channels (mono, stereo, 4, 5.1, 7.1), sample rate
  and bitrate [S11].

## Starting values by destination

These are [judgment] starting points; the destination's own spec
wins.
- **Social and web, 1080p**: H.264, 8-bit or 10-bit if the platform
  accepts it, CRF 17 to 20, keyframe interval of 2 seconds, 2 B-frames,
  AAC 48 kHz 192 to 256 kbps. Vertical 1080 x 1920 for stories and
  reels.
- **Master for archive**: ProRes 422 HQ, or EXR sequence for a
  graded hero; 48 kHz PCM.
- **Broadcast**: the broadcaster's file spec; ProRes 422 HQ is
  common, check frame rate, loudness and true peak.
- **HDR**: H.265 or AV1, 10-bit, Rec.2100 PQ display; only when the
  destination plays it [S10].
- **Alpha for editors**: ProRes 4444 or PNG sequence [S11].
- **Cinema or screen**: ask for a DCP-capable partner; Blender does
  not deliver a DCP.

## Colour tags

Tag the file with the right primaries and transfer: scene display
settings apply unless the output panel overrides them [S11]; an
override per output is possible [S10]. A film rendered in sRGB
display and tagged as BT.709 can look slightly different on a player
that reads the tag; test on the destination. [judgment]

## Checks on the exported file

Run these on the file, not the project:
1. Decode the whole file without error; frame count equals the
   plan.
2. Duration, frame rate, dimensions, codec, bit depth, pixel format
   and colour tags equal the spec.
3. Audio: rate, channels, duration within one frame of picture,
   loudness and true peak on the destination's target.
4. File size under the destination's ceiling.
5. Three sampled frames (first, middle, last) compared with the
   master frames; difference small.
6. First 2 seconds: no black or flash frame unless designed.
Whether it looks right is `viewer-or-check`.

## Failure modes

- Banding in gradients: 8-bit encode of smooth sky; raise bit depth,
  add grain, raise bitrate.
- Washed or dark on a phone: a colour-tag mismatch.
- Player refuses the file: odd dimensions or unsupported profile.
- Audio out by a second: a variable-rate source or wrong frame range.
- Huge file: CRF too low or keyframe interval too short.

## Quality gate

An export report names settings used and each check with its result;
a failed check returns the file, never ships it.

## Built-in encoder against an FFmpeg encode (measured 2026-12-14)

Run on `bpy` 5.3.1 (Cycles, 16 samples, denoised, 480 x 270, 50
frames, 25 fps; `media_type` set to VIDEO before FFMPEG) [S13921]. The
same 50 PNG frames were also encoded by FFmpeg 6.1.1 at CRF 18,
`slow`, tagged BT.709 limited range. SSIM is against the PNG frames:

| File | Size | SSIM | GOP | Index at |
|---|---|---|---|---|
| Blender H.264, CRF medium, preset good | 43.8 KB | 0.9862 | 15 frames | end |
| FFmpeg libx264 CRF 18, slow | 57.5 KB | 0.9887 | 50 (set) | front |

- Blender's own MP4 came out tagged correctly: `High`, `yuv420p`,
  BT.709 primaries, transfer and matrix, `tv` range. The earlier
  worry that the built-in path loses colour tags did not hold on
  this build.
- Its `moov` box was after the media data (no faststart), so a
  browser cannot start playing until the whole file is fetched; its
  keyframes fell every 0.6 s, finer than a platform needs.
- FFmpeg gave 0.0025 higher SSIM for 31% more bytes; the difference
  is a setting choice more than an encoder gap. The reason to
  encode in FFmpeg is control: faststart, a 2 s closed GOP, an
  explicit CRF, loudness and a ladder of ratios from one master.

## Choosing

- A social or web file: frames from Blender, then encode, tag and
  faststart in FFmpeg (the ffmpeg pack's platform-handoff.md); not
  the built-in encoder, whose index sits at the end of the file.
- A quick review file for the owner of the film: the built-in H.264
  is acceptable, tagged correctly; not for upload.
- A master: ProRes 422 HQ or an EXR sequence; not H.264.
- A client who needs a DCP: a partner; Blender does not deliver one.
- Alpha for editors: ProRes 4444 or PNG sequence; not WebM.
