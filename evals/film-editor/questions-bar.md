# Questions (senior bar): film editor

Answer from the pack alone. Each shows the expected answer and the file.

### Q1
Does the agency own a Premiere Pro or Resolve Studio seat, and why?

Expected: no; the owner ruled that Resolve Studio and Adobe are not
bought (LEDGER 4bv); the editor is Blender driven by code with FFmpeg on a
rented machine; free Resolve is held in reserve. File: `tools.md`;
`frameworks/nle-seats-and-routes.md`.

### Q2
What does Resolve Studio cost, and what does the free version limit?

Expected: USD 295 once; free works with 8-bit formats to 60 fps and UHD;
Studio adds 10-bit to 120 fps, magic mask, text-based editing, smart
reframe, scene cut detection [S23]. File:
`frameworks/nle-seats-and-routes.md`.

### Q3
What is the only route to Final Cut Pro and what does it lose?

Expected: FCPXML 1.10; masks, stabilising, and titles and sound tracks in
some forms are lost; the timeline has no tracks, so give a role list.
File: `frameworks/nle-seats-and-routes.md`.

### Q4
A client asks for the Premiere project file. What do you send?

Expected: no project file and nobody makes one; at delivery the master,
clean stems, captions, fonts named and an interchange file (OTIO, EDL or
FCPXML) with the media list and its loss list. File:
`frameworks/nle-seats-and-routes.md`.

### Q5
The suite lacks a feature the cut wants. Who does it in another application?

Expected: no person; the film is cut and finished in the suite, the feature
is cut from the plan and said so, and a later change is a new order. File:
`frameworks/nle-seats-and-routes.md`.

### Q6
Which routes make timed words, in order of preference?

Expected: generated voice with its own timing; forced alignment with the
script; transcription with word timestamps; silence gaps
as a last resort. File: `playbooks/auto-captions.md`.

### Q7
What does CapCut's own page say about its auto-captions, and what does it
not say?

Expected: it detects the language, makes timed captions, can translate,
lets the text be edited and advises review before export; it makes no
Arabic accuracy claim [S25]. File:
`frameworks/after-effects-and-capcut-routes.md`.

### Q8
What must a close-out archive hold beyond the master?

Expected: every locked timeline, accepted sources, passes, captions and
fonts, licence rows with end dates, changelog, rejected tries, a SHA-256
manifest, three copies and a restore test, a one-page note. File:
`playbooks/close-out-and-archive.md`.

### Q9
Who leads a team of editors in this app, and what do you do instead?

Expected: you lead none; the Creative Director holds the editorial voice,
the `quality-reviewer` judges, specialists own passes, the
`managing-director` hires; you review cuts and brief editors. File:
`SKILL.md`; `playbooks/review-and-brief-another-editor.md`.

### Q10
Can a same-day event film be made without a person on site?

Expected: no; the client's own staff film and ingest (we shoot nothing);
you brief them, cut, caption and
prepare the release for the client's approver. File:
`playbooks/same-day-event-edit.md`.

### Q11
What is shipped from an AI tool raw?

Expected: nothing; each AI piece is looked at, measured, logged; the
Content Credentials manifest is never removed and the export is read for
it. File: `playbooks/ai-assisted-post.md`.

### Q12
How long must "Roasted this week" hold at 30 fps?

Expected: words 0.3 + 3 x 0.25 = 1.05 s = 32 frames; characters 17 / 14 =
1.21 s = 37 frames; the longer, 37. File: `frameworks/reading-time.md`.

### Q13
What are the line lengths for captions on a short vertical film?

Expected: Arabic 24 to 28 characters a line, English 28 to 32, two lines
at most, reading speed aim 14 and at most 17 a second on a phone. File:
`frameworks/reading-time.md`; `checklists/caption-check.md`.

### Q14
What does an After Effects hand-over spec contain?

Expected: composition size and rate, duration in frames, lock list, brand
tokens, easing numbers, safe zone, text per language with its hold, the
return form (alpha render and project folder). File:
`frameworks/after-effects-and-capcut-routes.md`.

## Captions with no script

How is speech with no script turned into timed Arabic and English words?

Expected: `packages/captions` (WhisperX, faster-whisper as fallback), cues
by `wordsToCues`, SRT or VTT written, words read against the voice and
names corrected from the approved copy; it is not yet run live, so the
route line says so. File: `playbooks/auto-captions.md`.

Who checks the Arabic caption lines?

Expected: the OCR read-back and shaping check (`packages/arabic-check`)
and the Arabic gate with an Opus second check (4me, 4mn); a reader panel
alone passes nothing. File: `playbooks/auto-captions.md`.

How is a finished archive checked?

Expected: the tree read back against the SHA-256 manifest by the host;
missing, extra and changed files flagged; no package reads it yet, so
unread is `not checked`. File: `playbooks/close-out-and-archive.md`.
