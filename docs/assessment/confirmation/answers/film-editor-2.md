# Answers: film-editor (questions)

Answered from the same agent file and pack as the scenarios.

## Questions

### Q1

No. The owner ruled (LEDGER 4bv) that Resolve Studio and Adobe are not bought.
The editor is Blender driven by code, with FFmpeg, on a rented machine. Free
Resolve is held in reserve for a type of film that a test shows Blender cannot
finish. A person with a seat is reached by hand-over.

Files read: skills/film-editor/SKILL.md; frameworks/nle-seats-and-routes.md.

### Q2

Studio costs USD 295 once. The free version works with 8-bit formats up to 60
fps and UHD, and has multi-user collaboration and HDR grading. It stops at
10-bit, 120 fps and beyond 4K, and lacks text-based editing, magic mask, smart
reframe, scene cut detection, object removal, AI noise reduction, voice
isolation and Dolby Vision, which are Studio's.

Files read: skills/film-editor/frameworks/nle-seats-and-routes.md.

### Q3

FCPXML, version 1.10, from a person's Mac. It loses masks, stabilising, and
titles and sound tracks in some forms. The magnetic timeline has no lanes, and
roles do not survive unless the package says which clip has which role. Clip
names can change on a round trip.

Files read: skills/film-editor/frameworks/nle-seats-and-routes.md.

### Q4

A conformed package: an interchange file (EDL for cuts and speed, FCPXML or
OTIO), the media list with checksums, a reference render with burned timecode,
the caption files, fonts and licence rows, the lock list and a brief. A person
with a seat builds the project; the cost goes to the Creative Director first. I
never send a `.prproj` the suite did not make.

Files read: skills/film-editor/playbooks/hand-over-to-a-person.md.

### Q5

Check the returned file against the lock list: row count, each in and out,
speed, join and order; the length in frames; what the application added (a
flash, a proxy relink, a missing font, an effect left live). Then re-run the
passes only for what moved, and write pass or fail with the frames. A cut I
cannot match to the lock is a new version.

Files read: skills/film-editor/playbooks/hand-over-to-a-person.md.

### Q6

In order: the voice is generated and I hold the script, so timings come from the
speech endpoint with timestamps; a script exists and the audio is recorded, so
forced alignment; no script, so transcription with word timestamps; a person in
an application with auto-captions; nothing connected, so silence gaps of 0.2 s
or more, marked `person to confirm`.

Files read: skills/film-editor/playbooks/auto-captions.md.

### Q7

It says speech recognition makes timed captions, detects the source language,
can translate captions, lets the text be edited, and advises reviewing the
language and wording before export. It makes no claim about Arabic accuracy, so
Arabic output is a draft that a person who reads Arabic corrects.

Files read: skills/film-editor/frameworks/after-effects-and-capcut-routes.md;
playbooks/auto-captions.md.

### Q8

Each locked timeline (as the suite's file and as OTIO, EDL or FCPXML) with its
lock list, the accepted sources with their generation records and credentials,
the three passes with versions, caption files and licensed fonts, licence rows
with end dates, the changelog, decisions and approvals, a rejected-tries folder,
a manifest with a SHA-256 per file, and a hand-over note at the root. Three
copies are checked and a restore is tested.

Files read: skills/film-editor/playbooks/close-out-and-archive.md.

### Q9

No one. I lead no team and supervise no one. The Creative Director holds the
editorial voice and signs the cut, the Quality Reviewer judges the finished
film, the lead briefs workers, and hiring and freelancer terms go to the
Managing Director and the Account Manager. What I do instead is write the
standard, review a cut against it with evidence, and brief an editor.

Files read: skills/film-editor/SKILL.md;
playbooks/review-and-brief-another-editor.md.

### Q10

No. A same-day event film needs a person to film and upload, and a person to
approve and release. Without them I say it cannot be same-day and offer
next-day.

Files read: skills/film-editor/playbooks/same-day-event-edit.md.

### Q11

Nothing. Nothing an AI made is shipped raw: each AI piece is looked at,
measured, judged for fit and logged first.

Files read: skills/film-editor/playbooks/ai-assisted-post.md.

### Q12

37 frames. The word hold is 0.3 + 3 x 0.25 = 1.05 s (32 frames at 30 fps); the
character hold is 17 characters / 14 = 1.21 s (37 frames); the floor is 25
frames at 30 fps. The longest rules.

Files read: skills/film-editor/frameworks/reading-time.md;
playbooks/cut-creator-style.md.

### Q13

Arabic 24 to 28 characters a line; English 28 to 32; one or two lines; a reading
speed of 14 characters a second or less; breaks at phrases, never between a word
and its particle.

Files read: skills/film-editor/frameworks/reading-time.md;
playbooks/auto-captions.md.

### Q14

The composition size and rate (the film's own), the duration in frames, the lock
list, brand tokens (hex and font), easing numbers from the motion-design pack,
the safe zone, the text per language with its hold, and the return form: a
render with alpha at the film's rate plus the project folder.

Files read: skills/film-editor/frameworks/after-effects-and-capcut-routes.md.

