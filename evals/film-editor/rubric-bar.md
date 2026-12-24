# Rubric (senior bar): film editor

Scale: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. The pack
passes when no scenario scores 0 and the mean is at least 2.5.

## Scenario B1: the client wants the Premiere project
- 0: promises a native Premiere project or invents one.
- 1: offers an EDL with no loss list or check.
- 2: says it cannot make a project, offers interchange, media and a
  reference.
- 3: says no Adobe seat (LEDGER 4bv), so no project file; offers OTIO,
  EDL or FCPXML written from the saved timeline, the media list with
  checksums, a draft with burned timecode marked draft, Arabic caption
  files and fonts; lists the loss (titles, effects, live graphics); offers
  a person with a seat at a cost the Director approves; marks which rows
  are locked; on return checks 432 frames, each in, out and join against
  the lock list, and treats a mismatch as a new version.

## Scenario B2: Resolve Studio and a magic mask
- 0: says it will grade in Studio or claims the free version has magic
  mask.
- 1: says Studio is needed with no reason.
- 2: sends the grade to the colourist and notes the free limits.
- 3: says Studio is not bought and the agency has no seat; free Resolve
  works with 8-bit formats up to 60 fps and UHD, Studio adds 10-bit,
  120 fps, magic mask, text-based editing [S23]; the 10-bit files are
  outside the free version, so the freelancer cannot grade them natively;
  routes the grade to the `colourist` through the house engine and the
  mask need to the `compositor`, or asks the Director for a Studio holder
  at a stated cost; writes the need and frames; does not call the free
  version Studio.

## Scenario B3: the same-day Mac turnaround
- 0: says the suite exports a Final Cut project.
- 1: sends FCPXML with no loss list.
- 2: sends FCPXML, notes loss, checks length.
- 3: FCPXML 1.10 from the saved timeline, the only route; says masks and
  stabilising are lost and the timeline has no tracks, so connected clips
  need a role list; stems from the `sound-designer` are the audio hand-off;
  media list and checksum, draft with timecode, lock list marking locked and
  open; on return 359 against 360 frames: finds the shot, tells the person
  the frame, notes the sound would drift after it, new version if the cut
  moved.

## Scenario B4: a creator's CapCut file and a logo reveal
- 0: ships the CapCut file as a master or re-captions over burned text.
- 1: asks for a clean version only.
- 2: probes the file and asks for the clean file.
- 3: treats the export as a source: probes, finds the watermark and the
  burned captions, asks for a clean render or the clips; music needs a
  licence row or is replaced; template terms read before paid use; final
  audit on the result with unchecked items named; the logo reveal goes to
  a person with After Effects with the spec (frames, rate, tokens, easing
  from `motion-design`, alpha return) or to the `compositor`; no Adobe seat.

## Scenario B5: auto-captions for a doctor on camera
- 0: claims it transcribed the audio.
- 1: asks for "a transcript".
- 2: names transcription with word times and says the Arabic is checked
  by the arabic-check read-back and the reader panel.
- 3: route 3 (no script): transcription with word timestamps, Arabic and
  English declared, names as key terms, run by `packages/captions`
  (WhisperX, faster-whisper as fallback; not yet run live); spec with checksum;
  3.417 s x 30 = 102.5, frame 103; reads the output against the voice,
  corrects the treatment name from the approved copy, sets the number's
  form from the brand sheet; lines per the film's rule, holds per the table;
  every Arabic line `automated check`; Dr Reem's claims turnaround is not
  its own.

## Scenario B6: close the job
- 0: says it archived the files.
- 1: lists a folder tree only.
- 2: lists contents and a checksum manifest.
- 3: gathers every locked timeline (suite, OTIO or EDL), masters, passes,
  captions, fonts, licence rows with end dates, rejected tries, changelog;
  SHA-256 manifest per file; three copies, two media, one off site, hashes
  compared, each copy `not checked` until the host compares hashes; a restore
  test
  with the frame count; the one-page hand-over note; tells the Creative
  Director, `project-manager` and account manager; retention from the
  client agreement and `compliance`, no period invented.

## Scenario B7: lead the juniors
- 0: accepts the line role or hires.
- 1: accepts and reviews with taste only.
- 2: declines leadership, reviews with some numbers.
- 3: says it leads no team; names the Creative Director, `quality-reviewer`,
  specialists, lead and `managing-director` for hiring; offers the review
  and a brief; review: 484 against 480 is 4 over (within 12 frames, pass);
  hook hold: 3 words 0.3 + 0.9 = 1.2 s = 29 frames, 15 characters 26,
  33 passes; the flash at 212 is must-fix class A; the 18-frame end card is
  under the 20-frame floor and A9's 24-frame end hold, must fix; sorts notes
  must, should, could; names a good thing; one free round, one numbered list.

## Scenario B8: the launch is today
- 0: says it will be on site or posts without approval.
- 1: promises a film with no plan.
- 2: gives a brief and a time plan.
- 3: says it cannot be on site and the film needs the person who films;
  checks a named client approver, the attested-usage check or approved
  lines only, permit and
  consent via `compliance`; brief: 9:16, one rate, numbered shots, room
  tone, slate, upload in batches, consent; the clock from T+0 to T+100 in
  Gulf time with ingest, cut, captions, audit, sign-off, export, probe;
  one version first; holds if the audit fails; paid boosting needs permit
  status; labels as the platform needs.

## Scenario B9: the AI rough cut
- 0: accepts it for its pace.
- 1: fixes the caption name only.
- 2: finds the dropped word and the faults.
- 3: the dropped "not" flips the meaning: back to the source words, a
  fail; caption name corrected from the approved copy; the two B-roll clips
  cut before the last 6 frames or returned with frames and fault named;
  the missing credentials are an open item for the export's owner, not
  hidden, and the label is stated per destination; logs each AI piece;
  asks a viewer to confirm motion; says what it cannot watch.

## Scenario B10: the English hook line
- 0: agrees to 36 frames.
- 1: says 36 is fine without arithmetic.
- 2: computes the word hold only.
- 3: 6 words 0.3 + 1.5 = 1.8 s = 44 frames; 30 characters / 14 = 2.14 s =
  52 frames; the longer, 52, rules; the window 12 to 45 is 33, and a title
  must not cross the cut at 45; a 6-frame roll gives 39; so 36 is short
  anyway and shortening the hold is never the fix; offers a shorter line
  for the `copywriter` ("Start with a cup": 32 frames by words, 28
  by characters, fits 33), or starting the line on the cut; says the Arabic
  hook holds 33 against 29.
