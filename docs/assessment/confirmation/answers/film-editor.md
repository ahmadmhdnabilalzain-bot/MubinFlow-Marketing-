# Answers: film-editor

Answered from `agents/film-editor/agent.md` and the pack it routes to.
Frame counts are my arithmetic at the stated rate. I hold no Adobe or
Resolve Studio seat and write nothing as if I had used one.

## Scenarios

### Scenario B1: the client wants the Premiere project

I cannot make a Premiere project file, and I will not send anything named
`.prproj` that the suite did not make. I can send a conformed package for
`rim_c0171` v2 (432 frames, 24 fps, seven shots):

- an interchange file written from the saved v2 timeline: FCPXML 1.10, or an EDL
  if only cuts and speed matter. Premiere imports an EDL or FCPXML;
- the lock list, each of the seven shots as `locked` or `open` (frames at 24
  fps), and the media list with a SHA-256 per source;
- a reference render with burned timecode, marked `draft`, never delivered;
  stills at the joins;
- the Arabic caption file, the fonts with their licences, and the licence rows,
  including the music bed's end date and whether a retail screen is covered.

The client's editor loses: any native project, Essential Graphics templates,
Dynamic Link, markers beyond the lock list; masks and stabilising; titles (the
Arabic titles are looked at in a render, not trusted from the file); and sound
tracks in some forms. That list goes in the package before they ask.

Before sending I ask, through the Creative Director: their Premiere version (a
newer project will not open in an older one), the working size and rate, and
what exactly they will change. A 6-second cut for a retail screen is 144 frames
at 24 fps, and a shorter version is its own `rough-cut` version row, not a
change of the master. If they want a real project, a person with a seat builds
it from my file, and the cost goes to the Creative Director first.

When the 6-second cut returns: open the returned interchange file against the
lock list, row count, each in and out, speed, join and order; check the frame
count (a one-frame drift moves every sound after it); check what the application
added (a flash, a relink to proxy media, a title in an uninstalled font, an
effect left live); read every Arabic word in a render, whole and in order;
confirm the music's rights cover the retail use. I write `person returned: pass
or fail` with the frames. A cut I cannot match to the lock is a new version, not
a correction.

Files read: skills/film-editor/frameworks/nle-seats-and-routes.md;
playbooks/hand-over-to-a-person.md; frameworks/picture-lock.md.

### Scenario B2: Resolve Studio and a magic mask

The freelancer cannot do it on the free version. The free version works with
8-bit formats up to 60 fps and UHD 3840 by 2160, and has HDR grading and
multi-user collaboration. These files are 10-bit, which the free version stops
at, and magic mask is a Studio feature. 50 fps and UHD alone would fit.

Studio costs USD 295 once. It adds 10-bit up to 120 fps and beyond 4K,
text-based editing, magic mask, smart reframe, scene cut detection, object
removal, AI noise reduction and voice isolation, and Dolby Vision. The page
names Resolve 21.

What I do: the agency holds no Studio seat (owner ruling), and I never write
that I used it. The suite does not run a magic mask; it refuses it as
`not-connected`. So I split the job. The grade goes to the grade pass, within
the
limits of the house engine; the skin cut-out and any mask go to the compositing
pass.
If the Director still wants a Studio mask, a person with a Studio seat outside
the agency does it; I check the edition first, write the brief and the lock
list, and take the return against the lock. Paying for a seat or a freelancer is
the Creative Director's call, and the owner's if it spends money, with my
recommendation: not worth buying for one film. Free Resolve stays in reserve for
a type of film that a test shows the house engine cannot finish.

One caution for Sahaab: a skin grade must not read as an outcome claim.
[judgment]

Files read: skills/film-editor/frameworks/nle-seats-and-routes.md; SKILL.md;
uae.md.

### Scenario B3: the same-day Mac turnaround

Final Cut's only route is FCPXML 1.10, written from the locked timeline (360
frames, 24 fps) and saved as `_v2` by the version rule.

What travels:
- the FCPXML, the lock list (each shot `locked` or `open`, in frames), the media
  list with checksums, original names, constant frame rate;
- a reference render with burned timecode (draft, never delivered) and stills at
  every join;
- the Arabic and English caption files and the fonts, with licences;
- the sound pass's stems (voice, music, effects) at 360 frames, plus a role
  list by clip, because Final Cut roles do not survive the file;
- the brief: one goal, numbered changes, what stays locked, deadline in Gulf
  time, return as a new file and a render, never an overwrite, and one owner for
  questions.

What does not travel: masks, stabilising, titles and sound tracks in some forms.
The magnetic timeline has no lanes, so the person reads connected clips. I say
so in the package.

The check on return: 359 frames against 360 locked. I open the returned file
against the lock list and find the row whose out is one frame short. A one-frame
drift moves every sound after it, and the stems are built to 360. I return it
with the shot and frame numbers and ask for the fix, not for a render. I also
compare clip names and source ranges (round trips rename clips), then look for a
flash, a relink or a missing font. Passes re-run only for what moved. A cut I
cannot match to the lock is a new version.

Files read: skills/film-editor/frameworks/nle-seats-and-routes.md;
playbooks/hand-over-to-a-person.md; frameworks/picture-lock.md.

### Scenario B4: a creator's CapCut file and a logo reveal

CapCut file: it is a source clip, never a master. I probe rate, size, loudness,
burned captions and watermark. I do not edit over the burned word-by-word
captions: a second layer would double them. I ask for the clean take if there is
one. The template end card and its watermark do not go in a paid film. The
trending music has no licence row, so it does not go in. A caption that pops
below 20 frames at 24 fps fails the floor. If the creator's cut must be the
deliverable, I run the final film audit on it and say what I could not check.
The paid-partnership label, the creator's permit status and usage rights are the
Creative Director's and compliance's; no record means hold.

Logo reveal: no After Effects seat. For a 2-second reveal the motion-design
pack's numbers give the brief and a person builds a custom one. I write the
hand-over spec: composition size and rate (the film's own), duration in frames
(48 at 24 fps), the lock list, brand tokens (hex and font), easing numbers, the
safe zone, any text with its hold, and the return: a render with alpha at the
film's rate plus the project folder.

Who does what: I do the probe, the spec and the take-in. A person with an After
Effects seat builds the reveal; engaging them is the Creative Director's and the
account side's (terms). The compositing pass takes cut-outs and clean-up. The
Arabic
Editor confirms any Arabic.

Taking it back: frame count equals the slot, the alpha edge is clean on a light
and a dark card, every Arabic word whole and in order, no letter animated alone,
brand colour within tolerance. An element that moves picture is a change after
lock.

Files read: skills/film-editor/frameworks/after-effects-and-capcut-routes.md;
playbooks/cut-creator-style.md; frameworks/reading-time.md.

### Scenario B5: auto-captions for a doctor on camera

Route: no script, recorded audio, so route 3: transcription with word
timestamps, language set to Arabic with English declared as the second language,
the doctor's name and treatment names given as key terms. The suite's adapter
does not call these endpoints today, so each call is a person's or a change
request through the Creative Director; I say so in open items. The fallback is
route 4 (a person with an application that auto-captions), then route 5: silence
gaps of 0.2 s or more as phrase bounds, each `person to confirm`.

Spec I give: the file and its checksum (the file the cut uses, conformed at 30
fps, or the times shift); Arabic and English; the brand and treatment names
spelled as the approved copy has them; one speaker; word times in seconds to
three decimals.

Conversion: 3.417 s x 30 = 102.51, so frame 103.

Checks:
- every word has a start frame, in order, none overlapping;
- read against the voice: the misspelled treatment name is set from the approved
  copy, never as the recogniser heard it;
- "ثلاثة أسابيع" came back as "3": I set the form from the brand sheet's digit
  rule and check the voice. It is also a claim on a clinic film, so it must
  equal the claims log and Dr Reem signs it;
- lines: Arabic 24 to 28 characters, English 28 to 32, two lines, 14 characters
  a second at most, hold at least the longest of word hold, character hold and
  the 25-frame floor at 30 fps; caption as spoken, code-switching included;
- the sidecar file made from the same list as the burned layer;
- every Arabic line listed as `person to confirm`; the route named in the
  deliverable.
Transcribing a person's voice is processing their data: consent and retention go
to compliance.

Files read: skills/film-editor/playbooks/auto-captions.md;
frameworks/reading-time.md; uae.md.

### Scenario B6: close the job

I cannot copy files, so I prepare the archive and name who runs it; I cannot say
"archived" until a person confirms the hashes.

What it holds beyond the master: every delivered file with its destination id;
each locked timeline (v1 and v2) in the suite's form and as OTIO, EDL or FCPXML,
with the lock list; the accepted source assets with their generation records and
Content Credentials; the grade pass (CDL or `.cube`, versioned), the sound pass
(stems at film length) and the composite pass; caption files, fonts with
licences and the title sheet; the licence rows with end dates; the changelog,
review decisions and client approvals; a folder of rejected tries with one line
each; and a hand-over note at the root.

How it is proved: a manifest with path, bytes and SHA-256 for every file; three
copies on two kinds of storage, one off site, with hashes compared on each copy
and each marked `not checked` until a person confirms; and a restore test on a
clean location: open the timeline, relink every source, count the frames against
the lock, render a still of the first and last frame and compare with the
delivered file. A restore never run is `not checked`.

Before that I confirm the last changelog row says `closed` with a date.

Whom I tell: the Creative Director (film closed, archive location); the project
manager (job done); the account manager (licence end dates and re-use limits for
the client). Retention of footage with people follows the client's agreement; I
ask, record a delete-by date, and a person deletes. I do not invent a period.

Files read: skills/film-editor/playbooks/close-out-and-archive.md.

### Scenario B7: lead the juniors

Not mine: I lead no team and supervise no one; the Creative Director holds the
editorial voice and signs the cut, the Quality Reviewer judges the finished
film, the lead briefs workers, and hiring and a freelancer's terms go to the
Managing Director and the Account Manager's commercial side. I will not say I
have supervised anyone. Mine: a written standard in numbers, a review with
evidence, and a brief for any editor. The freelancer search I pass to the people
above.

Review of the 20 s Daleel cut at 24 fps:
- Length 484 against 480: 4 frames over, within half a second (12 frames). Pass,
  noted.
- Hook line: 3 Arabic words need 0.3 + 3 x 0.3 = 1.2 s, 29 frames; it holds 33.
  Pass, if the line is short enough for the character hold (33 frames covers
  about 19 characters); I check it.
- Flash at frame 212: must fix. Trim 2 frames at the join.
- End card holds 18 frames, under the 20-frame floor, and the end should hold
  1.0 to 1.5 s: must fix. Take the frames from a later shot to keep 480.
- Should fix or could try: I have no taste notes without seeing the picture; I
  would add them with a frame each.
- Not checked: first two seconds muted, safe zone, loudness; I name them as
  open.

One numbered list, each note with class, frame and a change, two rounds, a date
in Gulf time. A third round is a new price. The Creative Director signs.

Files read: skills/film-editor/playbooks/review-and-brief-another-editor.md;
SKILL.md; frameworks/reading-time.md.

### Scenario B8: the launch is today

Yes, but only with a person on site who films and uploads, an approver and a
releaser on call (Layla, or the Creative Director's route), and ideally someone
who reads Arabic. I cannot be on site. Same-day does not skip sign-off, and the
post is a person's release. The mall's filming rules and a crowd's faces are
compliance's to rule; escalate now. Without the approver the answer is next-day.

Brief to the person on site (send before 4 pm):
- vertical 9:16, 1080 by 1920, one frame rate for the whole shoot (24 or 30);
- numbered must-haves, each held 6 s with the camera still: the sign or
  entrance, the product in a hand, three faces reacting (consenting), the crowd
  wide, the hero moment, a clean end frame;
- 20 s of room tone; a phone close to anyone speaking; no house music in a shot
  we publish;
- a clap or spoken slate per take; files named at once; upload in batches of ten
  with a strong connection; keep the card;
- a notice at the entrance; anyone who declines is out of frame; a named person
  who answers in five minutes.

The clock, Gulf time, T the moment the first batch lands. T-1: title sheet,
licensed bed and end card ready (done before 4 pm today, since the brief is
late). T+0 to 15: ingest, probe, checksum, reject the unusable. T+15 to 45: cut
to hook by frame 3, a change every 1.5 to 3 s, 15 to 30 s. T+45 to 60: words;
Arabic only approved lines. T+60 to 75: the final film audit and cover. T+75 to
90: sign-off. T+90 to 100: export and probe. T+100: hand to the person who
posts. If the first batch lands by 5 pm, 7 pm holds, with no slack. If the audit
fails, I hold: a wrong post cannot be recalled.

Files read: skills/film-editor/playbooks/same-day-event-edit.md; SKILL.md.

### Scenario B9: the AI rough cut

Nothing an AI made ships raw. I judge from stills and measures and say so.

- Frame 96 drops "not" from "this is not a quick fix": a meaning flip, fail. The
  sentence goes back to the source words.
- Founder's name misspelled in the captions: corrected from the approved copy; I
  rebuild the caption file from the fixed cut. Any Arabic line is `person to
  confirm`.
- Two generated clips with fused fingers in their last 6 frames: a clip is
  weakest in its last 4 to 8 frames, so I cut at the fault-free window and keep
  the faulty tail out. If the shot then runs too short, I return it with the
  frames and the fault named, through the Creative Director to the Generation
  Specialist. I also check hands held more than 12 frames and ask for a viewer's
  report on motion, or write `held for a person`.
- No Content Credentials on the export though the clips had them: I never remove
  or hide a manifest. I read the exported file for one and write the result as
  audit item A12. An export that strips it is an open item for the engine's
  owner, not hidden, and I do not claim credentials are present.

Then I log one row per AI piece (asset, tool, input id, human check, result,
label), note the label each destination needs (compliance's wording), run the
final audit and prepare the film for a person's release.

Files read: skills/film-editor/playbooks/ai-assisted-post.md;
playbooks/hide-generated-faults.md; checklists/final-film-audit.md.

### Scenario B10: the English hook line

The hold the Director asked for, 36 frames, fails. "Your morning starts with a
cup" is 6 words and 30 characters at 24 fps. The word hold is 0.3 + 6 x 0.25 =
1.8 s, 44 frames; the character hold is 30 / 14 = 2.14 s, 52 frames; the floor
is 20. The longest rules: 52 frames. The line now holds 33 (frames 12 to 45),
also short. Never shorten the hold; the title may not cross the cut mid-hold.

The hook rule is also four words or fewer. Decision, two ways, for the Director:
1. Keep the words: the line holds 52 frames (12 to 64) and the first cut moves
   to frame 64. That is 19 frames later, more than the 6 I may move a cut inside
   the plan, so I take the 19 from a later shot. Shot 1 runs 2.7 s, within the 3
   s change rule. If the cut is already locked, this is class C: a new version,
   and the passes re-run.
2. Shorten the line to four words or fewer, such as "Start with a cup" (hold 32
   frames), which fits the 36 the Director gave. The words are the Copywriter's,
   so the Copywriter approves.

My recommendation is 2, because it fits the hook rule. I do not change the cut
until the Director chooses.

Files read: skills/film-editor/frameworks/reading-time.md;
frameworks/short-film-structure.md; playbooks/change-after-lock.md.

The questions are in `film-editor-2.md`.
