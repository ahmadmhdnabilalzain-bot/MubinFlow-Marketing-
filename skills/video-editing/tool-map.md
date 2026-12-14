# Tool map

Read when the client's editor works in an application and the
pack's plain-numbers
instruction must be found in its controls. The pack stays tool-neutral:
every other file works from numbers and names. This file is only the
bridge, and it maps to four applications: Premiere Pro (PP; Adobe now
titles its help "Premiere"), DaVinci Resolve (DR), CapCut (CC), Final Cut
Pro (FCP). CapCut's maker documents few controls, so its column is thin:
many CapCut lines are `[unverified]`.

Sources and dates: PP from Adobe's help topic index [S31] (no date shown);
DR from the DaVinci Resolve 19.1 Reference Manual, February 2025 [S32];
CC from CapCut's help page of January 2026, its desktop guide of
November 2026, its speed-curve page and its help centre
[S33][S34][S42][S43]; FCP from Apple's Final Cut Pro User Guide
contents (no date shown) [S35] and its Enhance audio page [S46]; PP also
from Adobe's J and L cut page (updated 2 December 2026) and Trim mode page
[S44][S45]. A name here is a topic or control the
maker's page names. Where a page did not name a control, the line says
`[unverified]`. Menu paths and key commands change between versions: a
person checks the live application. Verified: 2026-12-06.

## Selects, markers, logging

- PP: markers ("Add a marker to a clip"), subclips, Source Monitor In and
  Out points; text-based editing and "Create a sequence with Paper Edit".
  [S31]
- DR: markers and the Media Pool bins and Smart Bins; metadata. [S32]
- CC: split and trim on the timeline; no logging feature named.
  `[unverified]`
- FCP: "Add keywords", "Select clips and ranges", "Work with markers".
  [S35]

## The cut (trim, split, ripple)

- PP: trim clips, Rate Stretch tool, Scene Edit Detection. [S31]
- DR: the Cut and Edit pages; Scene Cut Detection (timeline, Studio).
  [S32]
- CC: "Split" icon at the playhead. [S34]
- FCP: "Cut and trim clips", "Intro to trimming"; magnetic timeline.
  [S35]

## J and L cuts (split edits)

- PP: "Perform J cuts and L cuts": turn off Linked Selection, then use
  the Ripple Edit tool. [S44]
- DR: split edits are in the manual. [S32]
- CC: `[unverified]`
- FCP: "Create split edits". [S35]

## Retime, speed ramps, freeze

- PP: Speed/Duration command, Rate Stretch, Time Remapping, time
  interpolation methods, "Freeze a video frame". [S31]
- DR: Retime Controls (Clip menu) and the retime curve. [S32]
- CC: Speed tab, Curve tab (presets or a custom curve). [S42]
- FCP: "Change clip speed", "Create variable speed effects", "Preserve
  pitch in retimed clips". [S35]

## Stabilise

- PP: Warp Stabilizer ("Stabilize shaky footage"). [S31]
- DR: stabilisation controls in the Inspector and on the Color page.
  [S32]
- CC: `[unverified]`
- FCP: `[unverified]`

## Reframe for another shape

- PP: Auto Reframe (on a sequence or a clip). [S31]
- DR: Smart Reframe in the Video Inspector (Studio). [S32]
- CC: Video > Basic > Auto reframe; choose the ratio. [S34]
- FCP: "Adjust framing with Smart Conform" (Modify menu); "Crop clips".
  [S35]

## Dialogue clean-up

- PP: Essential Sound panel, "Improve dialogue clarity", "Repair
  dialogue", Enhance Speech, "Clean audio with bulk mute". [S31]
- DR: Fairlight page; Dialogue Leveler, Voice Isolation, noise
  reduction, De-Esser. [S32]
- CC: the desktop Audio tab names a voice changer [S34]; the help
  centre lists a Voice enhancer and a Background noise remover as web
  tools [S43]; desktop equivalents are `[unverified]`.
- FCP: "Enhance audio" (Loudness, Background Noise Removal, Hum Removal at
  50 or 60 Hz, Equalization, Voice Isolation; the last two are switched
  on manually), "Match audio", audio effects. [S46][S35]

## EQ and compression

- PP: audio effects and the Audio Track Mixer; Essential Sound panel.
  [S31]
- DR: Fairlight Equalizer and Dynamics. [S32]
- CC: `[unverified]`
- FCP: "Add and adjust audio effects". [S35]

## Ducking

- PP: "Automatically duck audio" (Essential Sound). [S31]
- DR: the Ducker Track FX plugin (Fairlight). [S32]
- CC: `[unverified]`
- FCP: `[unverified]` (manual volume keyframes: "Adjust volume"). [S35]

## Loudness metering and normalising

- PP: Loudness Meter, "Auto-match audio loudness". [S31]
- DR: Loudness Meters (set in Project Settings > General Options); the
  Normalize Audio Levels command. [S32]
- CC: `[unverified]`
- FCP: `[unverified]`

## Scopes

- PP: Lumetri Scopes ("Display Lumetri Scopes"). [S31]
- DR: waveform, parade and vectorscope. [S32]
- CC: `[unverified]`
- FCP: "Display video scopes", vectorscope options, "Detect out-of-gamut
  colors". [S35]

## Correction

- PP: Lumetri colour; "Correct color using color wheels", "Correct color
  using Hue and Saturation curves", "Correct color using HSL Secondary
  Controls", "Match color between shots", Auto Color. [S31]
- DR: the Color page; Shot Match, colour wheels and curves. [S32]
- CC: adjustment controls; "AI colour correction" for images is named.
  `[unverified]` for video scopes. [S34]
- FCP: "Balance a clip's colors", "Match color", Color Board, Color
  Wheels, Color Curves, Color Adjustments, masks. [S35]

## Looks, LUTs and colour transforms

- PP: "Add Look-up Tables", "Apply Lumetri looks", Color Management,
  "Tone mapping in Premiere". [S31]
- DR: Color Space Transform Resolve FX; Resolve Color Management; input
  and output colour space; timeline colour space; tone mapping. [S32]
- CC: Filters tab (preset looks). [S34]
- FCP: "Apply LUTs", "Use automatic color management", wide gamut and
  HDR topics. [S35]

## Titles and Arabic text

- PP: "Create titles", Properties panel, Motion Graphics templates,
  "Replace fonts". Right-to-left shaping `[unverified]`. [S31]
- DR: Text+ title generator. Arabic shaping `[unverified]`. [S32]
- CC: Text tab, "Add text". Arabic shaping `[unverified]`. [S34]
- FCP: "Add and adjust titles". Arabic shaping `[unverified]`. [S35]
- In every application the machine Arabic check and the reader panel confirm the
  lettering (arabic-titles.md).

## Captions

- PP: "Create captions", Speech to Text, caption styles, export caption
  tracks. [S31]
- DR: Create Subtitles from Audio (Studio). [S32]
- CC: Captions > Auto captions, choose language, Generate. [S34]
- FCP: "Generate subtitles automatically", "Create closed captions".
  [S35]

## Proxies and relink

- PP: "Create proxies", "Attach proxies", "Relink media". [S31]
- DR: Proxy Media and Optimized Media; Relink Clips. [S32]
- CC: `[unverified]`
- FCP: "Create optimized and proxy files", "Relink clips". [S28][S35]

## Interchange (XML, AAF, EDL)

- PP: export a project as an EDL, an FCP XML, AAF, or OMF. [S31]
- DR: AAF, EDL and XML are described in the manual. [S32]
- CC: `[unverified]`
- FCP: "Use XML to transfer projects"; roles export. [S35]

## Export presets

- PP: "Overview of export settings", "Create and save custom presets",
  "Export videos for social media". [S31]
- DR: Deliver page and Quick Export. [S32]
- CC: Export panel: resolution, frame rate and bit rate (the 2K and 4K
  options depend on the device) [S33]; codec is named in the desktop
  guide [S34].
- FCP: "Export files", share destinations, "Export final mastering
  files", Compressor presets. [S35]

## How to use this map

1. Find the pack file for the task; take its numbers.
2. Find the control here; confirm the live name in the application.
3. Enter the numbers; re-measure with the same inputs the pack names.
4. For any `[unverified]` entry, use the pack's numbers and read the control's
   live name from the application's own help or tooltip.

## The FFmpeg route: what was present here (2026-12-14)

FFmpeg 6.1.1 on this machine listed, among others: `sidechaincompress`,
`loudnorm`, `ebur128`, `afftdn`, `highpass`, `acrossfade`, `atempo`,
`eq`, `colorbalance`, `lut3d`, `zscale`, `tonemap`, `cropdetect`,
`blackdetect`, `freezedetect`, `silencedetect`, `scdet`, `xfade`,
`setpts`, `minterpolate`, `deshake`, `vidstabdetect` and `vidstabtransform`,
`drawtext`, `subtitles` and `ass`. Their defaults and traps are written in
the method files named in the Choosing list below; check a new machine
with `ffmpeg -filters` before relying on one, since a build can omit
`vidstab` or `zscale`.

## Choosing

Craft practice [judgment]; confirm against the brief.

- The client's editor is named: use that column of the map.
- No editor named: give the numbers and names only; the pack is
  tool-neutral.
- A code route (FFmpeg): the numbers in this pack map to filter options;
  the vendor-read defaults are in each method file (mixing, diagnosis,
  motion numbers).
