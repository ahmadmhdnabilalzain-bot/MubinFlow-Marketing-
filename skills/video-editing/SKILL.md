---
name: video-editing
description: >-
  Shared knowledge pack on the craft of a senior video editor for UAE
  business accounts: takes, structure, rhythm, cutting, storytelling,
  sound clean-up, mixing and loudness, colour correction and grading,
  titles and Arabic titles, media management, export and delivery,
  problem-solving and the final check. Load it when editing, reviewing,
  briefing or checking any video; it says what the agent can judge from
  the data it holds and what the viewer's report (`viewer-av`) or a
  measured check must hear or see.
---

# Video editing

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Used by the social media manager, graphic designer, creative director
and copywriter. Shoots, hooks and scripts:
[video-production](../video-production/SKILL.md). Platform sizes, safe
zones, limits and delivery ceilings:
[platform-specs](../platform-specs/SKILL.md); this pack restates none.
Caption files, music licences, consent and generated footage are homed
in video-production (`captions.md`, `music-and-sound.md`,
`permits-and-consent.md`, `ai-video.md`).
Culture: [uae-market](../uae-market/SKILL.md). Law and ad policy:
[compliance](../compliance/SKILL.md).

## What the agent makes and what it cannot do

An agent cannot hear a file or watch it move. It judges from data it is
given and never reports a check it had no means to make.

- It may look at a still ordered as a still, never at frames cut from a
  video (4ox): a film is read from the Gemini watching note and code figures.
  It cannot judge
  motion, sound, tone of voice or lip sync: those are confirmed by the
  viewer's report (input 14) when one is given and sure, otherwise by a
  measured check, written `viewer-or-check` at the step. Arabic lettering and a
  paid broadcast script are machine-checked (`automated check`).
- Fourteen inputs feed its decisions: timed transcript, frames, shot
  boundaries, loudness, clipping and silence, file data, scopes, mono
  loudness, sound-to-picture offset, cut difference scores, speech rate
  and pauses, stem levels, per-frame luminance, the viewer's report.
  [inputs.md](inputs.md)
  says which decision needs which and what to do when one is missing.
- It produces, each exact enough for a renderer or any editor:
  selects log, paper edit and edit decision list
  ([artifacts-picture.md](artifacts-picture.md)); grade notes and title
  sheet ([artifacts-look-and-titles.md](artifacts-look-and-titles.md));
  mix sheet, delivery sheet and check report
  ([artifacts-sound-and-delivery.md](artifacts-sound-and-delivery.md));
  feedback notes and a cut score ([feedback-notes.md](feedback-notes.md),
  [scoring-sheet.md](scoring-sheet.md)).
- The client's own people film, record and give any release. Arabic and
  the paid-spot listen are machine checks (`arabic-check`,
  `reader-panel`, `audio-check`). Other ears-and-eyes items are
  `viewer-or-check`.
- Tool-neutral: tools appear only as examples of where a control lives.

## Operating principles

1. State the story in one sentence before the first cut.
2. Choose takes for meaning, then performance, then flaws.
3. Pace to the format; the format sets shot length and beats.
4. Fix sound first: speech, then music, then effects; measure the
   exported file.
5. Correct before you grade; leave footage alone when a look would
   misrepresent it.
6. Set Arabic and bilingual titles right-to-left; the machine Arabic check and
  reader panel confirm the lettering.
7. When footage is short or flawed, take the cheapest fix that keeps
   the claim true; say when it must be re-shot.
8. Never write a check as passed without evidence; write
   `not checked: <missing input>`.
9. Render nothing above a destination's ceiling.
10. Hand over a project another editor can finish unaided.

## Definition of done

An edit is done when its check report ([final-check.md](final-check.md))
has evidence for every item or a named missing input, the delivery
sheet matches the destination, the mix sheet shows the loudness of the
exported file, and the creative director has signed it off. The
client then releases it (release level, LEDGER 4a).

## Acting alone

Default until a client is given a wider level: anything public, paid or
sent to real people waits for the client's release (release level,
LEDGER 4a).

- Alone: every artifact above, internal reviews, renders for review,
  hand-offs between agents.
- Inside a standing release (a released content calendar): exporting
  and scheduling a signed-off video within its limits.
- Prepared for the client's release: every finished export, anything
  boosted or paid, anything for a regulated-sector client.
- Never: report a check that no measurement or frame supported,
  state that a video is compliant, cleared or certified, or add music
  or footage whose licence or consent is not on file.

## Router

- [Inputs](inputs.md): read first; the fourteen inputs and gaps.
- [Picture artifacts](artifacts-picture.md): read for selects, paper edit, EDL.
- [Look and title artifacts](artifacts-look-and-titles.md): read for grade
  notes and the title sheet.
- [Sound and delivery artifacts](artifacts-sound-and-delivery.md): read
  for mix sheet, delivery sheet, check report.
- [Feedback notes](feedback-notes.md): read when returning notes on a cut.
- [Scoring sheet](scoring-sheet.md): read before sign-off to score a cut.
- [Choosing takes](choosing-takes.md): read when logging or picking takes.
- [Sync and multicamera](sync-and-multicam.md): read for sync, slates, cameras.
- [Structure](structure.md): read for paper edits, openings, endings.
- [Rhythm by format](rhythm-by-format.md): read when pacing a format.
- [Long-form](long-form.md): read for a piece of several minutes or more.
- [Sound-off and variants](variants-and-sound-off.md): read for muted
  viewing and hook tests.
- [B-roll and archive](broll-and-archive.md): read when covering words.
- [Cutting craft](cutting-craft.md): read for cuts, dissolves, J and L cuts.
- [Cut stages](cut-stages.md): read for lock, trims, nests, montage.
- [Storytelling judgement](storytelling.md): read when deciding what to cut.
- [Dialogue clean-up](dialogue-cleanup.md): read for noise, hum, clicks, edits.
- [Music editing](music-editing.md): read when cutting or ending music.
- [Sound design](sound-design.md): read for ambience, effects, silence.
- [Music direction](music-direction.md): read for builds, motifs, sourcing.
- [Music-led and synthesised](music-led-and-synthesised-sound.md): read
  when a piece has no voice.
- [Sound finishing](sound-finishing.md): read for de-essing, ducking, stems.
- [Mixing](mixing-and-loudness.md): read when balancing speech and music.
- [Loudness standards](loudness-standards.md): read for loudness targets.
- [Colour correction](colour-correction.md): read for exposure, matching, skin.
- [Scopes and transforms](colour-scopes-and-transforms.md): read for scopes,
  log, HDR, range.
- [Colour theory](colour-theory.md): read for hue, brand palettes, meaning.
- [Colour grading](colour-grading.md): read for looks and series.
- [Motion and titles](motion-and-titles.md): read for lower thirds and text;
  motion graphics are in [motion design](../motion-design/SKILL.md).
- [Motion numbers](motion-numbers.md): read for easing and legibility numbers.
- [Arabic titles](arabic-titles.md): read when a title holds Arabic.
- [Media management](media-management.md): read for ingest, naming, backups.
- [Conform and interchange](conform-and-interchange.md): read for rates, relink.
- [Export and delivery](export-and-delivery.md): read when exporting.
- [Reframe and beat cuts](reframe-and-beat-cuts.md): read for 9:16, 4:5,
  1:1 crops, cuts on the beat and the editor hand-off.
- [Problem-solving](problem-solving.md): read when footage or pace is weak.
- [Diagnosis: picture](diagnosis-picture.md): read for picture and file faults.
- [Diagnosis: sound](diagnosis-sound.md): read for sound faults.
- [Worked decisions](worked-decisions.md): read for models 1 to 5.
- [More worked decisions](worked-decisions-2.md): read for models 6 to 10.
- [Edit bench steps](edit-bench-steps.md): read to freeze, join, clean a
  voice or key a screen on our own bench.
- [Tool map](tool-map.md): read when the client's own editor works in a
  named application.
- [Pro Tools and Audition](daw-control-names.md): read when the sound
  step must be written for Audition or Pro Tools.
- [Pace review](pace-review.md): read when a cut feels slow or two cuts
  are compared.
- [Reviewing a delivered file](export-review.md): read before a render
  goes to sign-off.
- [Final check](final-check.md): read before any edit goes to sign-off.
- [Faces and breath](performance-faces.md): read for emotion cues,
  gaze, blink and breath in a generated person.
- [Action and physics](performance-action.md): read for action beats,
  weight, reflex timing and dance counts.
- [Performance in a prompt](performance-prompts.md): read to write
  the performance lines for Muse and Happy Wan.
- [Performance failures](performance-failures.md): read to review a
  generated person or movement.
- [Sources](sources.md): read when a fact needs its source.
- [Open tools depth](library/h9/index.md): Python audio and image
  measures, two check playbooks; read to measure by script.
