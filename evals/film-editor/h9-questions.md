# Questions: film-editor and video-editing, unit H9 (open tools depth)

Technical questions only (4gs). Keys give the file and source. Level
tags: (expert) is interviewer depth; (selection) asks which approach
and why not the others.

### H1 (expert) An EDL of a cut with a music track is opened by a colourist.
  What audio is in it?
None in the run here: the cmx_3600 writer wrote only the picture events, and the
audio track was lost. Send audio by XML, AAF or stems.
`film-editor/library/h9/interchange-reference.md` [S7600]

### H2 Which OTIO adapters come with `pip install opentimelineio`?
Only otio_json, otiod and otioz. cmx_3600, fcp_xml, AAF and ale need
OpenTimelineIO-Plugins.
`film-editor/library/h9/otio-scripting.md` [S7600]

### H3 What does an OTIO clip's `source_range` mean, against `range_of_child`?
source_range is the span taken from the media; range_of_child is the clip's
place in the track. Mixing them moves later clips.
`film-editor/library/h9/otio-scripting.md` [S7601][S7602]

### H4 (expert) A clip's media reference has no available range. What happened
  in the run, and what do you do?
The XML wrote but failed to read back with a NoneType error. Always set
available_range on an external reference.
`film-editor/library/h9/interchange-reference.md` [S7601]

### H5 What happened to a 01:00:00:00 start timecode through EDL and XML?
EDL record time began at 00:00:00:00 (lost); FCP 7 XML kept it. Write the start
in the hand-over note.
`film-editor/library/h9/interchange-reference.md` [S7602]

### H6 (expert) A gap sits next to a dissolve and the EDL writer stops with
  'value cannot be negative'. Cause and workaround?
In the run the pair failed while each alone worked; the cause was not
traced. Fill the gap with a slug or send XML; log it.
`film-editor/library/h9/interchange-reference.md` [S7600]

### H7 How does an EDL show a speed change and what unit is used?
An M2 line with the clip name and a rate in frames per second (48.0 for 2x at 24
fps).
`film-editor/library/h9/interchange-reference.md` [S7600]

### H8 (selection) A locked picture-only cut goes to a Resolve colourist. EDL,
  XML or the NLE project, and why not the others?
EDL: the colourist needs picture events only. XML adds tracks the grade does not
need; the NLE project does not open across tools.
`film-editor/library/h9/interchange-reference.md` [S7600]

### H9 (selection) A cut has three audio tracks and titles going to a mixer.
  Which format and what loss list?
XML or AAF by the mixer's request, not EDL (drops audio). List lost: track
names, retime, custom metadata, as measured.
`film-editor/library/h9/interchange-reference.md` [S7600]

### H10 Which PySceneDetect detector finds fades to black?
ThresholdDetector: it uses average brightness. Content finds hard cuts.
`film-editor/library/h9/scene-and-shot-detection.md` [S7603]

### H11 What are the minimum scene length defaults?
Python 15 frames; command line 0.6 s.
`film-editor/library/h9/scene-and-shot-detection.md` [S7603][S7604]

### H12 (expert) A 1 s dissolve was missed at ContentDetector 27. What did
  lowering the threshold do?
At 15 it found the dissolve at its end (3.0 s); at 8 it also fired mid-dissolve
(2.52 s). The boundary moves with the threshold: log a range.
`film-editor/library/h9/scene-and-shot-detection.md` [S7603]

### H13 What frames did the detectors report for cuts at 3 s and 5 s at 25 fps?
Frames 75 and 125 (0-based), 76 and 126 in the CSV's 1-based list; three scenes.
`film-editor/library/h9/scene-and-shot-detection.md` [S7604]

### H14 (expert) Why can a copy cut at a detected frame be wrong by a second?
Copy cuts land on the previous keyframe; the test clip had one I frame in the
first 50. Re-encode or cut on keyframes.
`film-editor/library/h9/scene-and-shot-detection.md` [S7612]

### H15 (selection) A 4-hour event recording needs a shot log. Detector, FFmpeg
  select or a person?
A detector with a minimum length, then you check a contact sheet. select
gives times only; logging by hand is too slow.
`film-editor/library/h9/scene-and-shot-detection.md` [S7603]

### H16 (selection) Handheld action footage floods ContentDetector with false
  cuts. Which approach?
AdaptiveDetector (rolling average); not on still footage where it can hide a cut
beside a moving shot.
`film-editor/library/h9/scene-and-shot-detection.md` [S7603]

### H17 How do you tell a variable-rate file from a constant one with ffprobe?
Print each frame's pts_time and count the gaps: two values means variable.
Compare r_frame_rate and avg_frame_rate.
`film-editor/library/h9/ffprobe-reports.md` [S7612]

### H18 (expert) In the test file r_frame_rate was 30/1 and avg_frame_rate
  600/29. What does it say?
A variable rate: 30 gaps of 0.0333 s and 29 of 0.0667 s. Convert to constant
before cutting.
`film-editor/library/h9/ffprobe-reports.md` [S7612]

### H19 What does `-read_intervals %+2` do?
Reads only the first 2 seconds, for a sample.
`film-editor/library/h9/ffprobe-reports.md` [S7612]

### H20 Why count frames rather than read nb_frames?
The container figure can be an estimate; -count_frames decodes and fills
nb_read_frames, at a cost in time.
`film-editor/library/h9/ffprobe-reports.md` [S7612]

### H21 What changed between MoviePy 1 and 2 in trimming?
subclipped replaces subclip; effects use with_effects. v1 recipes fail on v2.
`film-editor/library/h9/scripted-editing.md` [S7605]

### H22 (expert) A MoviePy MP4 passes the picture spec but fails audio. Cause?
Without audio_codec the soundtrack was MP3, not AAC (measured). Name the codec.
`film-editor/library/h9/scripted-editing.md` [S7605]

### H23 In melt, is `out=74` inclusive and how long is `in=25 out=74`?
Inclusive; 50 frames (2.0 s at 25 fps).
`film-editor/library/h9/scripted-editing.md` [S7606]

### H24 (expert) Two 25-frame clips with `-mix 10`: how many frames, and why?
40: the mix overlaps 10 frames (25 + 25 - 10).
`film-editor/library/h9/scripted-editing.md` [S7606]

### H25 (selection) Forty clips need the same lower third. MoviePy, melt or an
  editor?
A script. MoviePy for logic on a short list, melt or FFmpeg for volume; an
editor only for one-offs.
`film-editor/library/h9/scripted-editing.md` [S7605][S7606]

### H26 Why can a program write a Kdenlive or Shotcut project?
Both build on MLT, whose project format is XML of producers, playlists,
tractors, filters and transitions.
`film-editor/library/h9/open-desktop-editors.md` [S7607][S7608][S7609]

### H27 What is Olive's status?
Its home page says 'Olive will return': paused. Do not plan a job on it.
`film-editor/library/h9/open-desktop-editors.md` [S7610]

### H28 (selection) A client wants the open editor's project file opened in
  their Premiere. Possible?
No direct route; send EDL or XML. Resolve, Premiere and Final Cut stay hand-over
routes.
`film-editor/library/h9/open-desktop-editors.md` [S7607]

### H29 (expert) A 10 s pyloudnorm measure raises 'Audio must have length
  greater than the block size'. Why?
The clip is shorter than the 0.4 s gating block. Pad or measure with FFmpeg
ebur128.
`video-editing/library/h9/python-audio-measures.md` [S7613]

### H30 (expert) pyloudnorm says -23.05 and ebur128 says -23.0 on one tone. Is
  either wrong?
No; two meters differ slightly. Say 'about' and name the standard (BS.1770-4 as
implemented; -5 is in force).
`video-editing/library/h9/python-audio-measures.md` [S7613][S7615]

### H31 (selection) A spec has a true-peak limit and 300 files. Which tool?
pyloudnorm for LUFS in a CSV plus FFmpeg ebur128=peak=true for peak; pyloudnorm
has no true-peak function.
`video-editing/library/h9/python-audio-measures.md` [S7613]

### H32 (expert) librosa.load returns a file at 22050 Hz mono. How do you
  measure it fairly?
Pass sr=None and mono=False, or read with soundfile at the native rate.
`video-editing/library/h9/python-audio-measures.md` [S7614]

### H33 oiiotool --diff returns what for identical and different images?
Exit 0 PASS for identical; exit 1 FAILURE for different. A pipe hides the
status.
`video-editing/library/h9/image-measures-oiio.md` [S7611]

### H34 (expert) A lossy JPEG fails a bare --diff. How do you set it to pass
  sensibly?
Default fail threshold is 0.000001. Use --fail 0.1 --failpercent 1 (7 pixels in
the test were over 0.1); name them in the script.
`video-editing/library/h9/image-measures-oiio.md` [S7611]

### H35 (selection) Compare two clips for a codec change, or two EXR stills for
  a render change?
Clips: FFmpeg ssim/psnr/libvmaf. Stills and EXR: oiiotool --diff. oiiotool does
not read clips.
`video-editing/library/h9/image-measures-oiio.md` [S7611]
