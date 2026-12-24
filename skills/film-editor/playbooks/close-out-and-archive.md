# Playbook: close out a film and archive it

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A `video-deliverable` is signed, the film is delivered or released by its
person, and no change is open. The film is not done until another editor,
a year on, can open the archive and rebuild any version without asking
you. The folder tree, naming and backups are in the media management file
of the [video-editing](../../video-editing/SKILL.md) pack; this is the
close-out for this pack's film, with the checks that make it provable.

## What a senior archives, and why

Not only the master. A client returns in a year with "the same, for
Ramadan". What saves the week: the locked timeline of each version, every
accepted source, the passes with their versions, the licence rows with
their end dates, and the note that says what is what. Working timelines
(the tries that were rejected, with why) are kept in a folder apart, so a
repeat does not repeat a failed idea.

## Steps

1. Freeze. Confirm the final version of the `rough-cut`, the three passes
   and the `video-deliverable` are signed and no change is open. Done
   when the changelog's last row says `closed` with a date.
2. Gather, in the pack's tree (`00_brief` to `07_delivery`):
   - masters and every delivered file, with the destination ids;
   - every locked timeline, as the suite's file and as OTIO, EDL or
     FCPXML [S19][S7], one per version, plus the lock list;
   - the accepted source assets with their generation records and Content
     Credentials where the host holds them ([smart-assisted post](
     ai-assisted-post.md));
   - the grade pass (a CDL or `.cube` table with its version), the sound
     pass (stems at the film's length), the composite pass;
   - caption files, fonts with their licences, the title sheet;
   - the licence record rows with their end dates
     ([compliance](../../compliance/SKILL.md), licence record);
   - the changelog, the review decisions and the client's approvals;
   - the rejected tries folder with one line each: what, why not.
   Done when each version in the changelog has its timeline and its
   delivered file.
3. Write the manifest: path, size in bytes and a SHA-256 for every file.
   The suite's render answers give frames, bytes and SHA-256 [S19]; for
   other files the host computes them. Done when the manifest
   lists every file and no file is missing from it. Read the archive
   back: list the tree against the manifest, count the files, and flag a
   missing, extra or changed-hash file. No package reads an archive yet:
   the host runs it, and an archive not read back is `not checked`.
4. Copy three times on two kinds of storage, one off site, then compare
   the manifest's hashes on each copy (media management, three copies and
   a checksum list). You cannot make the copies yourself unless the host
   gives you a storage tool; write the instruction, name who runs it and
   mark each copy `not checked` until an automated check confirms its hashes.
5. Test a restore on a clean location: open the timeline, relink every
   source, count the frames (equal to the lock), render one still of the
   first and last frame, compare to the delivered file. Done when the
   check is written `pass` or `fail` with the frames. A restore never run
   is `not checked`.
6. Write the hand-over note (below) and put it at the archive's root.
7. Close with the right people: the Creative Director (film closed,
   archive location), the `project-manager` (job done), the account
   manager (licence ends and re-use limits to tell the client). Done when
   each has the location and the end dates.
8. Retention: footage with people, voices and locations follows the client's
   agreement and the law ([compliance](../../compliance/SKILL.md): media
   access and retention; data protection). Do not invent a period: ask and
   record it as a row with a delete-by date; the Creative Director
   takes the deletion of live data to the managing director to settle.

## Version matrix and hand-over table

One row per version: destination, language, shape, file, frames, SHA-256.
The hash is the render's if one was made in this session; otherwise the
cell reads `not computed: no render in this session`. Never invent a
hash.

| destination | language | shape | file | frames | SHA-256 |
|---|---|---|---|---|---|
| (one row per version) | | | | | |

Below the table list the stems by name, as the sound pass gave them
([take in the passes](take-in-the-passes.md), step 2): each stem file,
its track and its length in frames. A stem the sound pass named and the
hand-over leaves out is a fail. Three languages is three rows per shape.

## The hand-over note (one page, at the root)

- What this is: client, job id, film, destinations, versions, dates.
- How to open it: which timeline file is current, frame rate, size, what
  the interchange files lose.
- Where each thing is: the tree in one line per folder.
- What is locked, and the last change after lock, with its version.
- Rights: each licence row, holder, use, end date; re-use needs a new row.
- What stays open: items marked `automated check` and who has them.
- Who to ask, and what not to touch.
Done when a reader with only the note can say where the Arabic caption
file is and when the music licence ends.

## Fixture example

Rimal Roastery film `rim_c0171`, versions v1 to v2. Archive: 14 files in
`06_exports` with their SHA-256; `05_project` holds the v1 and v2
timelines (suite form, OTIO and EDL); `rejected` holds the dissolve try
of s03 to s04 ("two frames at once, tears the pour"); the music row
LIC-music-b-2027 carries its end date, so the note says the film may not
run after it without a new row. The off-site copy is `not checked` until
an automated check confirms its hashes. The restore opens v2, relinks 7 sources,
counts 432 frames, and the last still matches D1.

## Failure modes

- A project that relinks to a drive that is gone.
- Only the master kept: the Arabic cannot be re-timed.
- Hashes written for the folder, not each file.
- Licence end dates missing: the film runs after its music expires.
- A copy count claimed that nobody checked.

## Effort
An hour a film with the manifest scripted; a restore test adds ten minutes.

## Choosing

- **Archive the project, stems, sources and the log** fits any film that
  may be re-versioned; **archive the master only** fits a film that will
  never change, which is rare.
- **Hash every file rendered in this session**; a cell with no render
  reads `not computed: no render in this session`, and a hash is never
  invented.
- **Move used sources to a cheaper tier** fits a tight space; deleting
  them first is rejected because it removes the check of a claim.
- **A flat OTIO plus a render with burnt timecode** fits the project
  record (see [interchange](../library/h9/interchange-reference.md)).
