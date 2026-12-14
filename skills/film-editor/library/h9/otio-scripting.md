# Framework: scripting a cut with OpenTimelineIO

Verified: 2026-12-14

## When to use

Use it when a cut must be built, checked or changed by a program: a
conform list from a spreadsheet, a batch of cut-downs from one master,
a check of a timeline before it leaves. Run here (14 Dec 2026): Python
3.13, `opentimelineio` 0.18.1, `OpenTimelineIO-Plugins`.

## Install and adapters

`pip install opentimelineio` gives only `otio_json`, `otiod` and
`otioz`; `pip install OpenTimelineIO-Plugins` adds `cmx_3600`, `fcp_xml`,
`AAF`, `ale`, `burnins`, `maya_sequencer`, `svg`, `xges` [S7600]. Run
here: the first list printed three names, the second eleven.
Rule: install the plug-ins package in the same environment, then list
`otio.plugins.ActiveManifest().adapters` and keep that list in the log.
Trap: a missing adapter fails at write time with "Could not find
plugin", after the cut was built.

## Build a timeline

```python
import opentimelineio as otio
from opentimelineio import opentime as ot, schema as s
tl = s.Timeline(name="demo")
tl.global_start_time = ot.RationalTime(86400, 24)   # 01:00:00:00
tr = s.Track(name="V1", kind=s.TrackKind.Video)
tl.tracks.append(tr)
ref = s.ExternalReference(
    target_url="file:///m/A.mov",
    available_range=ot.TimeRange(ot.RationalTime(0, 24),
                                 ot.RationalTime(500, 24)))
tr.append(s.Clip(name="A", media_reference=ref,
    source_range=ot.TimeRange(ot.RationalTime(10, 24),
                              ot.RationalTime(48, 24))))
otio.adapters.write_to_file(tl, "demo.otio")
```

Run here: this wrote and read back with the clip name and range intact.
Rule: always set `available_range` on an external reference; the XML
reader failed without it (see the interchange file).
Starting point: one rate per timeline, in frames: write the rate once
and build every `RationalTime` from it.
When to depart: a mixed-rate source (a 25 fps clip in a 24 fps cut):
keep the clip's own rate in its source range; OTIO stores rate with the
time, so a mix is legal and is the usual cause of an off-by-frames
conform. Convert only at export, and say so.
Trap: `tr.range_of_child(c)` is the position in the track; the clip's
`source_range` is the position in the media. Mixing them moves every
later clip.

## Read and change

`tl.find_clips()` walks every clip; `tr.range_of_child(c)` gives record
position; `tl.duration()` gives the total. Run here: a three-clip track
with a 12-frame gap reported start frames 0, 60 and 132 and a duration of
156 frames, which equals 48 + 12 + 72 + 24.

## Choosing

- OTIO scripts: fit conform checks, batch versions, hand-over
  files; do not fit pixel work. Nearest alternative, FFmpeg concat
  ([joining](../../../ffmpeg/joining-concat.md)): fits a render of a known
  list; why not for an editorial hand-over: it keeps no names or ranges.
- `otiotool` and adapters on the command line: fit one-off conversion;
  why not for checks: a script can assert, a converter only converts.
