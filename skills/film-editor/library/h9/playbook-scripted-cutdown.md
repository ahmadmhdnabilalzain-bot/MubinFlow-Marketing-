# Playbook: cut-downs from one master by script

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Brief to hand-in. Use it when one master gives many cut-downs (15 s,
10 s, 6 s; a Reel, a Story; Arabic and English end cards) by rule.

## Brief

Write first: the master and its frame rate; the list of cut-downs with
in and out frames; the end card per language; the output spec per
platform ([platform handoff](../../../ffmpeg/platform-handoff.md)).

## Steps

1. Write the list as data (a CSV: name, in frame, out frame, end card).
2. Build each cut as an OTIO timeline from the list
   ([scripting](otio-scripting.md)), and run the checker on all.
3. Render with MoviePy or melt for a short list, or with FFmpeg for a
   long one ([scripted editing](scripted-editing.md)); name the audio
   codec every time.
4. Probe every output against its spec with the script of the FFmpeg pack.
5. Contact-sheet the first and last frame of each cut-down.
Hand-in: the CSV, the outputs, the probe report, the sheet.

## Quality gate

- Every output passes its spec (codec, size, rate, audio codec).
- No cut-down starts or ends mid-word; the listening tool checked the
  joins.
- File names follow the pack's safe-name script.
- The list and the outputs are one-to-one: no extra, no missing.

## Choosing

- Scripted: fits 6 or more outputs with one rule; does not fit outputs
  that each need a new creative decision.
- Hand-cut in an editor: fits 2 to 3 outputs; why not for 20: a day.
- FFmpeg only: fits the biggest batches; why not when a person must
  reopen the cut: no timeline survives.

## Worked example (invented)

Al Noor Tutoring, a Dubai after-school centre, has one 60 s film. The
list asked for 15 s and 6 s versions, each with an English and an Arabic
end card: four outputs. The script wrote four timelines, the checker
passed all four, and four H.264 files with AAC audio were probed against
the social spec; one failed on the audio codec (MP3 by default in
MoviePy) and was re-rendered. The listening tool checked both Arabic
joins.
