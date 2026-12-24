# Reference: DaVinci Resolve edit page, Fusion clips and proxies

Verified: 2026-12-14. Edit commands read from the 19.1 manual
[S7100]. Project settings, proxies and interchange re-read on
2026-12-14 from the Resolve 21 Reference Manual, July 2026 [S16710];
the product page names Resolve 21 [S16715].

## When to use

The agency edits in Blender with FFmpeg and holds no Resolve seat
(LEDGER 4bv). Read this to brief a person who has the seat, to judge
a cut returned from one, or to write a hand-over that survives the
trip. Never write that you used Resolve. Free Resolve is held in
reserve; the Studio licence is a purchase the Creative Director takes to the
managing-director agent under the standing rules.
References are ideas (4gx).

## The pages and what each is for

Media (import, metadata, proxies), Cut (fast cutting), Edit (the
full timeline), Fusion (node compositing), Color, Fairlight (sound),
Deliver [S7100]. One project holds all pages, so a clip edited on
Edit is the same clip graded on Color. That is the reason to finish
in one application.

## The edit commands

Rule: choose the edit by what the timeline should do to what is there.
- Insert (F9): pushes everything later. Overwrite (F10): replaces what
  it lands on. Replace (F11): swaps one clip for another and keeps
  length and position. Place on Top (F12): puts it on a higher track.
  Ripple Overwrite (Shift-F10): overwrites and closes the gap.
  Fit to Fill (Shift-F11): retimes the clip to the marked gap.
  Append to End (Shift-F12) [S7100].
- Three-point editing: set any three of source in, source out,
  timeline in, timeline out; the fourth is worked out [S7100].
- Trim: the Trim tool does slip, slide, ripple and roll. Slip moves
  the picture inside a fixed clip; slide moves the clip and changes
  its neighbours' lengths; roll moves one cut point; ripple changes
  length and moves all that follows. Comma and period nudge; the S
  key toggles slip and slide. Dynamic Trim runs the change with the
  JKL keys [S7100].
- Sync: slip, roll and slide leave the rest of the timeline alone;
  ripple can break sync far away, so use it with care [S7100].
Starting point: roll to fix a cut, slip to change what is seen, ripple
only on a track with no sound sync to hold. [judgment]
Trap: Replace and Fit to Fill look the same on a short gap; Fit to
Fill changes speed, so a 2 s clip fitted to a 3 s gap plays at 67 %
and may look slow. Check the speed it set.

## Compound clips, Fusion clips, adjustment clips

- A compound clip packs a stack into one clip, for tidiness and for
  moving several layers as one.
- A Fusion clip (New Fusion Clip from the right-click menu) sends a
  stack to the Fusion page; its working resolution is the timeline's,
  whatever the source, so a 4K source in an HD timeline is compositor
  work at HD [S7100]. Set the timeline size before you make it.
- An adjustment clip puts one correction or effect over every clip
  beneath it [S7100].
Trap: effects inside a compound clip hide from the timeline view; list
them in the hand-over notes.

## Proxies and the render cache

- Generate Proxy Media from the Media Pool; the project settings
  choose the proxy resolution (original, half, quarter, eighth,
  sixteenth, or automatic) and the format (ProRes, DNxHR, H.264,
  H.265) [S7100]. Proxies link to the source by metadata, so the
  grade and the final render use the originals.
- Starting point: half resolution ProRes Proxy or DNxHR LB for
  4K camera files; H.264 only to send across the internet. [judgment]
- Trap: a proxy carries the audio embedded; replacement audio synced
  later is not in it [S7100]. Relink to originals before the final.

## Project settings that decide the result [S16710]

- Timeline frame rate: set before any media goes in. The first import
  into an empty pool offers to match the media; once clips are in the
  pool the rate cannot change. Importing an AAF or XML sets it in the
  import dialog.
- Drop-frame timecode is off by default; interlace processing is a
  separate tick for interlaced media.
- Mixed frame rates: a "Mixed frame rate format" menu conforms the way
  the source editor did (Final Cut Pro 7, Final Cut Pro X and Media
  Composer differ); it sits in Master Settings and in the Load AAF or
  XML dialogs, and it too is fixed once the pool holds media.
- Mixed frame sizes follow the Image Scaling setting; Super Scale
  (Studio only) makes 2x, 3x or 4x more pixels. It is not used on a film
  of ours: no generation upscaler and nothing past 1080p (5ay).
- Sizing: zoom no more than 10 to 20 percent over native, or it softens.
- Proxy and optimised media: resolution is Original, Half, Quarter,
  Eighth, Sixteenth or automatic; format is uncompressed, ProRes or
  DNxHD, chosen per project. Where the proxy files land is a
  preference: a Proxy subfolder beside the media, the project setting,
  or ask each time.
- Render cache format has its own setting; background caching starts
  after a set number of idle seconds.
- Scratch disk: the first volume in the storage list holds stills and
  cache, so make it the fastest.

## Interchange out of Resolve [S16710]

- File > Export > Export AAF, XML, DRT; also right-click a timeline in
  the pool: Timelines > Export. A .drt file moves a timeline between
  Resolve projects; no media goes with it.
- An imported AAF left unedited can be exported again with its original
  audio and effects, if the original file is still where it was.
- An edited timeline needs Generate New AAF, which drops audio and
  effects Resolve does not support. XML keeps unsupported effects inside
  the file even after edits.
- EDL: one video track only, the one with the destination control. A
  Missing Clips EDL lists offline media with reel, source and record
  timecode, to hand to whoever holds the media.
- Round-trip presets in Deliver (Final Cut Pro or Avid AAF) write the
  rendered media and the matching file together.
Trap: exporting a plain AAF after rendering graded media for a round
trip: the manual says use the preset, not the menu command.
Related: the [interchange reference](../h9/interchange-reference.md).

## Free and Studio, read 2026-12-14 [S16715]

Studio is USD 295 once. The free version works with 8-bit formats to
60 fps and UHD 3840 x 2160; Studio adds 10-bit to 120 fps and beyond
4K, and the Neural Engine tools. A brief at 10-bit or 100 fps needs a
person with Studio.

## What to write for a person who has the seat

1. Timeline name, frame rate, resolution, colour management setting.
2. Media list with paths; a proxy note.
3. Compound and Fusion clips listed with what is inside.
4. Roles: which tracks are dialogue, music, effects.
5. The lock list (see [picture lock](../../frameworks/picture-lock.md)).

## Choosing

- Edit page: fits a film that will be graded and mixed on the same
  project. It does not fit a 15 s vertical bumper with one editor and
  a phone; CapCut or the house engine is quicker.
- Cut page: fits an event edit in hours, with sync bin and live
  overwrite. It does not fit a film with layered titles.
- Fusion clip: fits a few shots of compositing. A film-long
  composite wants the compositor's own pack.
- Proxies: fit 4K and RAW on a thin machine; skip them when the
  material is light H.264 on a fast disk.
- Free Resolve versus Studio: free fits a person who cuts and grades at
  8-bit, 60 fps or less, UHD or less; anything above, or Super Scale and
  the Neural Engine tools, needs Studio [S16715].

Related: [grade in the edit](grade-in-the-edit.md),
[seats](../../frameworks/nle-seats-and-routes.md), [index](index.md).
