# Framework: interchange formats, field by field, and what a round trip loses

Verified: 2026-12-14

## When to use

Use it before a cut leaves one tool for another: to a colourist, a
sound mixer, a compositor, another editor, or an archive. It extends
[conform and interchange](../../../video-editing/conform-and-interchange.md)
with measured losses. Run here (14 Dec 2026): OpenTimelineIO 0.18.1 with
OpenTimelineIO-Plugins from PyPI; the loss table below is what came back.

## The model underneath

An OTIO timeline is a stack of tracks; a track is an ordered list of
clips, gaps and transitions; a clip has a media reference and a source
range; a range is a start and a duration, and one clip's exclusive end
is the next clip's start [S7601][S7602]. Every format below is a view of
that model with some fields dropped.

Rule: carry the cut as `.otio` (lossless for the model) and export the
format the next seat needs from it; never chain one lossy format into
another.
Starting point: `.otio` as the master, EDL for picture-only cuts,
FCP 7 XML for a cut with several tracks, AAF only when a Pro Tools seat
asks for it by name.
When to depart: the next seat reads only one format; then that format is
the master of that hand-over and the loss list below is written into the
hand-over note.
Trap: trusting the file because it opened. A clean import says the
syntax was valid, not that nothing was lost.

## What each format holds

| Field | EDL (CMX 3600) | FCP 7 XML | OTIO JSON |
|---|---|---|---|
| Clip name | comment line | yes | yes |
| Source in/out | yes | yes | yes |
| Record position | yes | yes | implied |
| Several video tracks | one list per track | yes | yes |
| Audio tracks | only if written as events | yes | yes |
| Dissolve | event pair, D and frames | yes | yes |
| Speed change | M2 line, in frames per second | partly | yes |
| Markers | LOC comment | yes | yes |
| Custom metadata | no | no | yes |
| Timeline start (01:00:00:00) | no | yes | yes |
| Track names | no | no | yes |

## Measured round trip (a three-clip cut, one speed change, one marker)

Run here: build in Python, write, read back, compare.

- EDL: the clip name, source range, marker and a 2x speed change came
  back. Lost: the audio track (no audio event was written), the track
  name, the 01:00:00:00 start (record time began at 00:00:00:00), and a
  custom metadata block. The reel name was cut to the 8-character limit
  and a comment recorded the original.
- FCP 7 XML: the clip name, source range, marker, both tracks and the
  01:00:00:00 start came back. Lost: the track names, the speed change
  (no effect on read-back), and the custom metadata block.
- A gap between clips became a jump in record time in the EDL, not a black
  event, so a conform tool sees a hole. A transition next to a gap made
  the EDL writer stop with "value cannot be negative".
- A clip with no available range in its media reference wrote to XML but
  failed to read back (`'NoneType' object has no attribute 'start_time'`).

Run later the same day (same cut, same tool versions):

- AAF write failed on a hand-built timeline: `Cannot find mob ID for
  clip`. The adapter writes clips whose media came from an AAF; a clip
  with only a file path has no mob id. Read side: it reads files made by
  an NLE. So "write an AAF from the cut" is not a route here; the
  Pro Tools seat is served by the sound designer's own export of a
  session, or by the NLE's own AAF export [S14901].
- EDL kept the 2x speed change as an `M2` line in this run and the marker
  as a `LOC` comment; the audio track was not written at all.
- FCP 7 XML wrote and read both tracks and the 01:00:00:00 start; the
  retime was gone on read-back. The track names came back empty.

## What each adapter claims (vendor feature matrices)

| Feature | AAF [S14901] | FCPXML [S14902] | FCP 7 XML, EDL |
|---|---|---|---|
| Several video tracks | read, write | yes | XML yes; EDL one list each |
| Audio tracks | read, write | yes | XML yes; EDL by event only |
| Gaps | read, write | yes | EDL becomes a time jump |
| Markers | read, write | yes | yes |
| Transitions | read, write | no | dissolve yes |
| Speed, linear | read only | no | EDL M2 yes; XML lost here |
| Effects, colour decision list | no | no | no |
| Image sequences | no | n/a | not measured |

The FCPXML adapter is outside the batteries-included set; install it
apart [S14900][S14902].

## What each seat keeps and drops between editors

- **Resolve to Premiere or the reverse**: carry FCP 7 XML for cuts and
  tracks; expect lost retimes, nested sequences flattened and effects
  dropped. List every retime by hand in the note [S14900].
- **Any NLE to a colourist**: EDL plus a reference render; the grade
  works per shot and needs source in and out and reel names only.
- **Any NLE to a Pro Tools mixer**: the NLE's AAF, with the media rules
  (embedded or linked, handle length) agreed first; an OTIO file does not
  reach Pro Tools [unverified].
- **To the compositor**: an image sequence or a clip with a frame list;
  an EDL for the range; no effect travels.
- **Archive**: `.otio` plus the media list and a frame-numbered render;
  never the only copy as XML.

## Checks before a hand-over

1. Write the loss list for the chosen format into the note.
2. Read the file back with a second tool and compare clip count, total
   duration and the first and last source in-points.
3. Give a reference render with burnt-in timecode so the receiver can
   check the conform by eye. See [conform by OTIO](playbook-conform-by-otio.md).
4. Run [the checker](../../scripts/otio-check.mjs) on the `.otio`.

## Choosing

- `.otio` master: fits every internal hand-over and the archive; does not
  fit a seat that cannot read it, because it reads only through plug-ins.
- EDL: fits a picture-only cut sent to a colourist; its nearest
  alternative, XML, is better when sound or titles must travel; why not
  EDL for those: it drops audio tracks and keeps no names.
- FCP 7 XML: fits multi-track cuts into Resolve or Premiere; why not for
  speed changes: it lost the retime in this run, so list retimes by hand.
- AAF: fits a sound mixer on Pro Tools, written by the NLE; why not from
  OTIO: the write failed here on path-only media, and it drops effects.
- FCPXML: fits a Final Cut seat; why not for cuts with transitions or
  retimes: the adapter lists neither.
