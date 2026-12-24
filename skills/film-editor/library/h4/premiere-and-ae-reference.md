# Reference: Premiere Pro and After Effects, for hand-over

Verified: 2026-12-14. Premiere settings read from Adobe's own help pages
on 2026-12-14 [S16703] to [S16709]; Adobe's servers refused a plain
fetch, so the pages were read through a browser-based reader. After
Effects help was not read: its lines stay [unverified].

## When to use

The agency holds no Adobe seat (LEDGER 4bv). Read to brief a freelancer
who works in Premiere and After Effects, to read a project file they
return, and to pick the route in
[nle-seats-and-routes](../../frameworks/nle-seats-and-routes.md) and
[After Effects and CapCut](../../frameworks/after-effects-and-capcut-routes.md).
A purchase goes to the Creative Director, then the managing-director
agent, under the standing rules. References are ideas (4gx).

## Sequence settings (read 2026-12-14) [S16703]

Rule: set the sequence to the delivery spec before the first clip goes
in; Adobe says changing settings arbitrarily often loses quality.
- Editing Mode sets the format of preview and playback files only; the
  final file is set at export.
- Timebase: 24 for film, 25 for PAL and SECAM, 29.97 for NTSC. The
  timebase is locked once the sequence exists, so a wrong one means a
  new sequence and a copy of the clips.
- Frame size: the maximum is 10,240 x 8,192. Adobe says do not shrink
  the frame to cure slow playback; lower the playback quality or use
  proxies.
- Pixel aspect: square pixels for graphics and computer-made work.
- Fields: No Fields (progressive) unless the source is interlaced.
- Preview file format: the default of many presets is QuickTime ProRes
  422 LT. Where an effect forces a render, Premiere uses this codec;
  clips with no effect play from their own codec.
- Maximum Bit Depth keeps the colour of 10-bit and graphics files in
  effects and previews. Maximum Render Quality sharpens scaled
  frames, uses more RAM, and can make a compressed source look worse.
- Composite in linear colour needs GPU acceleration or maximum render
  quality; it can cut halos round text, and fades look smoother with
  it off.
Starting point: a sequence for a UAE vertical film: 1080 x 1920,
24 fps for cinematic or 30 to 60 for other movement, progressive, square
pixels, ProRes 422 LT previews. [judgment]
When to depart: a 24 fps cinema job, or a client file at 30 fps, sets
the timebase to the file, never the other way.
Trap: dropping a 29.97 clip into a 24 fps sequence conforms it to 24;
state the frame rate on every request. `edit-checks.mjs tc` converts
frame counts to timecode in both modes.

## Ingest and proxies [S16707]

- File > Project Settings > Ingest Settings offers four actions on
  import: Copy, Transcode, Create Proxies, Copy and Create Proxies.
  A primary destination and a proxy destination are set beside it;
  presets made in Media Encoder (.epr) can be added.
- Premiere proxies are not the same as After Effects proxies, and in a
  proxy project Dynamic Link to After Effects and editing audio in
  Audition are unsupported.
- Whether an export uses proxies or full media, and the Use Proxies
  tick in Export Settings, came only from a search summary of Adobe's
  help; the page was not read. [unverified]
Starting point: proxies for 4K or higher, or for many angles on a thin
machine; plain relink to full media before the final export. [judgment]
Trap: a freelancer sends back a project with proxies attached and no
originals: ask for a media list and a relink pass in the lock list.

## Multi-camera source sequence [S16708]

- Select clips, Clip > Create Multi-Camera Source Sequence. Sync by In
  or Out points, timecode, audio or clip marker. Timecode has sub-options
  (linear, sound, aux, ignore hours).
- Create Single Multicam Source Sequence keeps gaps in coverage; without
  it only overlapping clips are combined and the rest are left unused.
- Offset Audio by takes -100 to +100 frames for a separately recorded
  sound file; Move Source Clips to Processed Clips bin shows which clips
  were not used.
- Audio modes: Camera 1 (audio of one camera), All Cameras (all channels,
  up to 32), Switch Audio (audio follows the angle switched).
- Camera names: enumerate, track names or clip names.
Choosing: audio sync for a mixed-camera event with clapper or scratch
track; timecode only where all cameras were jam-synced; markers where
a flash or a clap is the only mark. Switch Audio fits a talk where each
angle has its own mic; it does not fit a separate sound recordist's mix.
Trap: Camera 1 audio plus the audio-follows-video switch does not work
together. Pick one mode before cutting.

## Interchange out of Premiere

- EDL: CMX 3600; best with one video track, two stereo audio tracks and
  no nests; a 32-character names option for names beyond 8 characters;
  merged clips arrive as separate clips [S16705].
- AAF: tested only with Avid Media Composer and Pro Tools; merged clips
  unsupported; no automatic relink in Avid, use Batch Import; embedded
  AAF over 2 GB fails on Windows [S16704].
- Final Cut Pro XML: opens in Final Cut Pro 7 or earlier, or through a
  third-party tool in Final Cut Pro X; pan, gain and level may not
  transfer; read the translation log [S16706].

AAF dialog choices [S16704]:
- Mixdown video renders all video tracks into one DNxHD or DNxHR MXF
  beside the AAF; unticked, the AAF links to each video file.
- For Avid Media Composer: tick Use tape sources when present only.
- For Pro Tools: tick Breakout to Mono; Files: Separate Audio keeps more
  metadata and reuses unchanged files; Format Broadcast Wave keeps iXML;
  Render: Trim Audio Files with Handle Frames in frames.
- Clip and sequence names: avoid `/ > < ® ü` and similar.
Trap: an AAF with a transition at a clip edge fails; each clip must be
at least as long as its transition, and a clip with two transitions at
least as long as both together [S16704].
More on what each format keeps: the [interchange
reference](../h9/interchange-reference.md).

## Export settings [S16709]

- Basic video: frame size, rate, field order, pixel aspect, Render at
  Maximum Depth (usually 32-bit float), Use Maximum Render Quality, Time
  Interpolation (used when the export rate differs from the source).
- Encoding: Performance (H.264 and HEVC) defaults to hardware
  accelerated; Profile; Level limits size, rate and bitrate; Export Color
  Space defaults to Rec. 709 in most presets; HDR10 metadata and
  mastering display values are set for HDR.
- Bitrate: CBR is fast and can hurt complex frames; VBR is smaller for the
  same quality; 2 Pass is slower and checks the whole file twice.
Starting point: H.264 VBR 2 pass for a review file, the delivery spec's
codec for the final; never send the review file as the final. [judgment]

## Review in Frame.io from Premiere [S16714]

In Premiere 25.6 and later the Frame.io V4 panel is built in. Export a
sequence from the panel to a V4 project, copy the share link, and reviewer
comments come back as timeline markers; the next export stacks as a new
version unless stacking is switched off. V3 accounts show greyed out. The
panel is the review route for a client with a Frame.io account; for one
without, deliver a file and a caption list.

## After Effects [unverified]

- A composition is a timeline of layers; precomps nest. [judgment]
- Dynamic Link joins a Premiere sequence and an After Effects
  composition without a render; the cost is slower playback and a
  fragile link if files move. [judgment]
- Motion graphics templates open in Premiere's graphics panel, where a
  person changes text without opening After Effects. [judgment]
- Render through Media Encoder; for a film that ends in Premiere, a
  ProRes or DNxHR file with alpha only where transparency is needed.
  [judgment]

## The route that survives

1. Cut in the house engine or Resolve; lock picture.
2. Send the motion artist a flat reference movie, the clip list and an
   EDL or XML of the cut, not the project itself.
3. Take back a rendered file per graphic with its alpha, at the
   timeline's frame rate; never take back a project to open without
   the fonts and plugins.
4. Check at the lock list in [picture lock](../../frameworks/picture-lock.md).

## What to write in a brief to an Adobe editor

1. Sequence settings: timebase, size, audio rate, colour, preview codec.
2. Fonts used, especially the Arabic ones, and their licences.
3. A list of every effect that is not native (so it is not lost).
4. A "do not touch" list (locked tracks, locked picture).
5. The export of record: format, codec, bitrate mode, colour space.

## Choosing

- Premiere: fits a client team that already works in Adobe and wants
  to open the cut. It does not fit a job where no one outside the
  agency opens it: deliver files.
- EDL: fits a simple cut for colour or conform. AAF: fits a sound
  hand-over to Pro Tools or an Avid finish. Neither fits a cut with
  nests and layered effects; send a reference movie as well.
- Proxies: fit 4K and above, many angles, a thin machine. They do not
  fit a job that needs After Effects links.
- Frame.io panel: fits client review with comments on the picture. It
  does not fit a client who will not make an account.
- After Effects: fits designed motion graphics and kinetic Arabic
  type. It does not fit a one-line lower third a title tool makes.
- Dynamic Link: fits a team on one fast machine. It does not fit a
  hand-over across offices; export files.
- The nearest alternative is Resolve with Fusion
  ([Resolve reference](resolve-edit-page.md)): one project for
  edit, graphics and grade, at the price of fewer third-party
  templates.

Related: [index](index.md), [Avid and Frame.io](avid-and-frameio.md).
