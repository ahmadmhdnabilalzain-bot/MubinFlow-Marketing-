# Framework: bins, metadata and selects, per editing seat

Verified: 2026-12-14

## When to use

Use it at intake, before the first cut, and again when a second editor
or an assistant joins. It adds the seat-by-seat project set-up to the
selects log in [artifacts picture](../../../video-editing/artifacts-picture.md).
References are ideas (4gx).

## The rule

Organise by how you will search, not by how the cards were filled.
Name once, tag once, search many times. A search finds only what was
entered: Resolve's own manual says Smart Bins are only as good as the
metadata [S7100].

## The scheme (any seat)

1. Folder on disk: `project/media/<camera-or-source>/<date>/`. Never
   rename the camera files after import; the link breaks.
2. Bins by purpose: `01 select`, `02 interview`, `03 b-roll`,
   `04 music`, `05 graphics`, `06 generated`, `07 vo`, `08 timelines`,
   `09 archive`. Numbers keep the order the same on every project.
3. Metadata, in this order of value: scene, shot, take; a one-line
   description; keywords (place, subject, framing, day or night);
   rating or flag; roll or card.
4. Selects: mark the usable range inside the clip, not the whole clip,
   and give it a keyword for the line or beat it serves.
5. Roles or colours for the sound: dialogue, music, effects, voice-over.
   A role set on import saves a day at the mix.
6. Version names for timelines: `film_v01`, `film_v02`; never "final".
   The lock is a note in the log, with the date.

Starting point: tag at the speed of one pass at 2x; an hour of rushes
takes about 30 minutes to tag and saves several hours of searching.
[judgment] When to depart: a 20-clip, one-day job needs only the
bins and one keyword; do not spend the day on metadata.
Trap: keywords typed freely drift ("kitchen", "Kitchen", "kitchens");
fix a list of 20 to 30 words on day one and paste from it.

## Resolve (S7100)

- Metadata Editor on the Media page: scene, shot, take, keywords,
  comments, camera and roll fields.
- Smart Bins gather clips by rules on any metadata, with groups of
  rules that match all or any; automatic Smart Bins can be switched on
  in the project settings [S7100].
- Power Bins are shared across projects: put the music library and the
  brand graphics there [S7100].
- Markers and clip colour flags mark moments and states; the Source Tape
  plays a whole bin as one clip for fast viewing [S7100].
- Match Frame jumps from a timeline clip to its source clip [S7100].

## Final Cut Pro (S7103, S7104)

- Library holds events (the media) and projects (the cuts); keyword
  ranges give Keyword Collections in the sidebar, live pointers to
  tagged clips; blue line for your keywords, purple for analysis
  keywords [S7104].
- Roles: every clip component holds one subrole, audio and video
  clips hold one of each; custom roles belong to the library; roles
  can be assigned on import; assigning the same subrole to two
  components merges them inside compound and multicam clips [S7103].

## Premiere (not read: Adobe pages refused the fetch)

Bins and labels, a project panel with metadata columns, markers and
subclips are the working tools; proxy workflow is attached at ingest.
[judgment] Verify against the vendor guide before a handover.

## Choosing

- Smart Bins or keyword collections: fit a long project with many
  shooters. They do not fit a three-clip film.
- Numbered bins by purpose: fit a team that hands over; a solo
  editor on one short can use two bins.
- Transcript-led selects (a paper edit): fit interviews and talks;
  mark the lines in the transcript, then cut to them. They do not fit
  footage with no speech.
- Proxies: fit camera files that stutter, or remote work. Original
  media fits a colour-critical finish; relink before the grade
  [S7100] [S7105].
- The nearest alternative to a metadata scheme is memory. It lasts
  until the second week.

Related: [Final Cut reference](final-cut-reference.md),
[Resolve edit page](resolve-edit-page.md), [index](index.md).
