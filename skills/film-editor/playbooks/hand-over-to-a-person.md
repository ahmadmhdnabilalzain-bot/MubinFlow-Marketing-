# Playbook: hand over to a person in an editing application

Verified: 2026-12-14

## Trigger

An optional route, taken by the client or a seat holder; nothing in the
film waits for it, and the default is the suite. A locked or near-locked
cut is to be opened by a person in Premiere Pro,
DaVinci Resolve, Final Cut Pro or After Effects: a client's editor, a
freelancer, a colourist's seat, or a Creative Director who wants to
try a change. Which application and why: [seats and
routes](../frameworks/nle-seats-and-routes.md). You cannot open the
application; this is the package you write and the check you run on what
returns.

## Steps

1. Ask for three facts through the Creative Director: the person's
   application and version, the frame rate and size they will work at,
   and what they will change. Done when each is written. A person who
   "will just tweak" is told what is locked (step 2).
2. Write the lock list from the `rough-cut` (shot id, source, in, out,
   speed, join, in frames at the film's rate) and mark each row `locked`
   or `open`. Done when a row the person may not touch says so.
3. Pick the interchange form: EDL (CMX3600) for cuts and speed only;
   FCPXML 1.10 for Final Cut, and for Resolve or Premiere when speed and
   joins matter (ask the person to confirm their build takes it); OTIO for a
   pipeline or a person who has the adapter
   [S19][S7]. Write one form from the saved timeline, not by hand.
4. Say what the form loses, in the package, per row of this table:

| Form | Keeps | Loses |
|---|---|---|
| EDL | source, in, out, order | titles, layers, most effects |
| FCPXML | cuts, speed, joins; grade as metadata | layers, masks, markers |
| OTIO | tracks, source ranges, metadata | effects, grades unless a CDL |

   Rows are the suite's own statement [S19] plus [judgment] for the
   Premiere and Resolve import detail. A grade travels as an ASC CDL and
   a look as a named `.cube` table [S19]. Done when the loss is listed
   before the person asks.
5. Conform the media: constant frame rate, original names, the media
   list with a checksum per file ([close out and archive](
   close-out-and-archive.md) for the method). Done when every source in
   the interchange file is in the media list.
6. Add the reference: a draft render with burned timecode, marked
   `draft: true`, never delivered [S19]; stills at every join; the
   caption files; fonts named and licensed; the licence record rows.
7. Write the brief to the person: the goal in one sentence, the numbered
   changes (one list), what stays locked, the deadline in Gulf time, how
   to return (a new interchange file plus a render, never an overwrite of
   the sent file), and who to ask. One owner for questions.
8. Record the hand-over in the changelog: version, to whom, form, date.
   Add the version matrix and the stems by name, as in [close out and
   archive](close-out-and-archive.md); a hash is never invented: write
   `not computed: no render in this session` where none was made.
   Done when the sent files carry a version and a checksum.

## Taking it back

1. Open the returned interchange file against the lock list: row count,
   each in and out, speed, join, order. Done when every locked row is
   equal and every open row's change is the one asked.
2. Check the length in frames against the lock; a drift of one frame
   moves every sound after it (picture lock).
3. Re-run the passes only for what moved; the grade and the sound take the
   new cut as a new version ([change after lock](change-after-lock.md)).
4. Check what the application added: a flash, a relink to proxy media,
   a title from an uninstalled font, an effect baked or left live.
5. Write `person returned: pass or fail` with the evidence in the
   `video-deliverable`. A cut you cannot match to the lock is a new
   version, not a correction.

## The client who wants the project file

The client's editor says "send me the Premiere project". You cannot make
one. Offer in this order: the interchange file with the media; a person
with a seat who builds the project from it (a new paid service needs the
owner: raise it with the Creative Director); or a conformed master with
clean stems and the caption
files, if the client only needs to re-cut or re-brand. Never send a file
named `.prproj` that the suite did not make.

## Fixture example

Rimal Roastery's agency of record asks for the 18 s master (432 frames,
24 fps) in Final Cut to cut a 6 s version for a retail screen. You send
FCPXML 1.10 written from `rim_c0171_timeline_v2`, eleven shots all marked
locked except s04 (open: the person may trim up to 8 frames from its
tail), the media list with seven checksums, a draft with burned timecode,
stills at the six joins and the Arabic caption file. The note says masks
and stabilising are not in the file and the Arabic titles are looked at
in a render. The return has 431 frames: s05's out is one frame short, and
the sound would drift from frame 240 on. You return it with the frame
numbers; the person fixes the out point.

Return check, always with the frame total: the returned timeline is
the film's total in frames at its rate (the fixture: 432 at 24 fps),
and each row's in and out equals the lock list. A total one frame
short is found by listing the rows whose out is early. You need no
Premiere version for a file nobody opens as a project; ask the
person's version only for a project file they will build.

## Failure modes

- No loss list: the person finds the missing titles at the deadline.
- A form chosen for convenience: EDL for a film whose words matter.
- An overwritten sent file: nothing to compare the return with.
- Trusting the render, not the file: a render can look right with a
  shifted source range.
- Version numbers in the person's file names that skip yours.

## Effort
Medium: a morning for a first hand-over, an hour once the template exists.

## Choosing

- **OTIO, EDL or XML** by the application: see [interchange
  reference](../library/h9/interchange-reference.md); the loss list goes
  in the note.
- **Package the cut** fits a person who will change it; **a reference
  render only** fits a person who will review.
- **Give our own timeline and media back** fits a client who asks and a
  licence row that allows it; we make no other application's project.
- **Check what returns** by clip count, duration and first and last
  source in-points before it enters the film.
