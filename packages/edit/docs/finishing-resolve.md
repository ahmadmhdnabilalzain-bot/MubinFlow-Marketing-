# The DaVinci Resolve Studio engine

`resolveEngine({ session })` (`src/resolve.ts`) is a `FinishingEngine`
that answers `engine: resolve-studio`, tier `professional`,
`draft: false`. It is written against `ResolveSession`
(`src/resolve-api.ts`), an interface of our own; `engines/resolve/
bridge.py` maps each method to Resolve's scripting calls and runs
beside the application. **It has not run against Resolve.** What is
proved here is the engine's calls, in order, and the bridge's mapping,
against a recorded stand-in; the live proof is
`MARKETING_RESOLVE_LIVE=1` (`tests/resolve.test.ts`) and is for a
machine with a GPU and a licence.

## What was read

The scripting README that ships with the application
(`Developer/Scripting/README.txt`), through a public copy: the gist
https://gist.github.com/X-Raym/2f2bf453fc481b9cca624d7ca0e19de8
(raw file, 1150 lines), whose own first line is `Last Updated: 24 Jul
2026`. The file names no Resolve version in its header. I could not
confirm the copy is byte-for-byte the shipped file; no installed copy
was available here. A person with the application should compare it
with Help > Documentation > Developer.

## Each call of the interface, and the scripting call behind it

- `hello`: `GetProductName`, `GetVersionString` (Studio: the name says so)
- `project`: `ProjectManager.CreateProject(name)`,
  `Project.SetSetting("timelineFrameRate", fps)`
- `media`: `MediaStorage.AddItemListToMediaPool([paths])`
- `timeline`: `MediaPool.ImportTimelineFromFile(file, {timelineName,
  importSourceClips})` (OTIO is listed among AAF/EDL/XML/FCPXML/DRT/ADL/OTIO),
  `Project.SetCurrentTimeline`, `Timeline.GetItemListInTrack("video", 1)`
- `cdl`: `TimelineItem.SetCDL({NodeIndex, Slope, Offset, Power, Saturation})`,
  all strings, three numbers separated by spaces
- `lut`: `Project.RefreshLUTList`, `TimelineItem.GetNodeGraph().SetLUT(node,
  path)`
- `savedGrade`: `Graph.ApplyGradeFromDRX(path, 0)` (there is no
  `Timeline.ApplyGradeFromDRX`)
- `sound`: `Timeline.SetTrackEnable("audio", i, False)` for each track,
  `Timeline.AddTrack("audio", "stereo")`, `Resolve.OpenPage("fairlight")`,
  `Project.InsertAudioToCurrentTrackAtPlayhead(file, 0, samples)`
- `render`: `GetRenderFormats`, `GetRenderCodecs`,
  `SetCurrentRenderFormatAndCodec`, `SetRenderSettings({SelectAllFrames,
  TargetDir, CustomName, FormatWidth, FormatHeight, FrameRate, ExportVideo,
  ExportAudio, VideoQuality, AudioCodec})`, `AddRenderJob`
- `start` / `status` / `stop`: `StartRendering([jobIds], False)`,
  `GetRenderJobStatus(jobId)` with `IsRenderingInProgress`, `StopRendering`
- `close`: `ProjectManager.SaveProject`, `CloseProject`

How the film's parts go in: the timeline as the suite's own OTIO file
(absolute source paths); each clip's grade, folded with the film's
grade into one CDL on node 1 (exact where the powers are 1, else
refused); a look as a saved grade with two nodes (`gradeTemplate`)
plus the LUT on node 2; the sound as the suite's mix plan mixed to one
file (the document has no call for levels, fades or ducking, so the
mix is made before Resolve and the clips' own tracks are disabled);
export settings as render settings.

## What a machine needs

- **System, GPU, drivers.** The document gives none. Resolve's own
  requirements apply; a GPU is for Resolve's own use and the document
  has no call to read which one rendered, so the engine reports none.
- **Start without a screen.** The document: "DaVinci Resolve can be
  launched in a headless mode without the user interface using the
  -nogui command line option... the various scripting APIs will
  continue to work as expected." Nothing else about it (a display,
  Xvfb, waiting for start-up) is said.
- **Environment.** For Linux the document gives
  `RESOLVE_SCRIPT_API=/opt/resolve/Developer/Scripting`,
  `RESOLVE_SCRIPT_LIB=/opt/resolve/libs/Fusion/fusionscript.so` and
  `PYTHONPATH=$PYTHONPATH:$RESOLVE_SCRIPT_API/Modules/` (for ISO
  installs `/home/resolve` in place of `/opt/resolve`).
- **Permission.** Scripts run from the console or the command line by
  default; a preference allows the local network. The document does
  not name the preference's labels. "DaVinci Resolve needs to be
  running for a script to be invoked."
- **Licence.** Studio functions return False in the free edition; the
  engine refuses a product whose name lacks "Studio". The document
  says nothing on how a licence is activated by command line.
- **Start and stop of a job.** `StartRendering` and `StopRendering`;
  the engine polls `GetRenderJobStatus` and stops the job on timeout.

## What the document does not say

Setting names for project resolution and colour science (only
`timelineFrameRate`, `timelineSampleRate`, `superScale` and a few
renamed ones are named), so the size comes in with the timeline and
the render settings; the keys and values of `GetRenderJobStatus` (the
bridge reads any key holding "status" or "percent" and passes the raw
answer on); any call for levels, panning, fades or ducking; any call
to set a transition type; adding a node; GPU information; licence
activation; the labels of the scripting permission; whether free
Resolve allows external scripting at all.
