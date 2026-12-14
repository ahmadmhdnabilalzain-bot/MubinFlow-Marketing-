# Media management

Verified: 2026-12-14 (Frame.io, Apple pages re-read, S17658,
S17659, S17651)

Read when ingesting, naming, storing, proxying, backing up or handing
over a project. A project is done when another editor can open it on
another machine and find every file without asking anyone. Output:
the folder tree, the naming log and the hand-over note below.

## Ingest

1. Copy cards or phone exports with a tool that checks each file with
   a checksum, never a drag and drop; keep the checksum list. [S29][S17658]
   Done when the checksum of every copy matches its source.
2. Make three copies before the card is cleared: working drive,
   second drive, and an off-site or cloud copy (three copies, two
   media, one off site). [judgment]
3. Probe each file and record the technical data (inputs.md): codec,
   resolution, frame rate, colour tags, channels, duration. Flag
   variable frame rate phone clips; convert them to constant frame
   rate before editing, or sync drifts. [judgment]
4. Log the shoot date, camera or phone, operator and the consent form id per
   clip in the ingest sheet. Consent itself stays with the client and the person
   filmed (permits-and-consent.md in video-production).

## Folder structure

One tree per project, same for every client:
```
<client>/<year>/<project-id>/
  00_brief/        brief, script, approvals, legal lines
  01_raw/          camera originals, never edited, read-only
  02_audio/        recorded sound, music (with licence files), voice
  03_graphics/     logos, fonts, templates, stills
  04_proxies/      proxy media, same names as originals
  05_project/      project files, one per version
  06_exports/      masters and deliverables, by date
  07_delivery/     what the client received, with the delivery sheet
```
Done when the raw folder holds nothing but originals and each new
file lands in its place.

## Naming

- Lowercase, no spaces, no Arabic characters in file names (they
  break on some systems and tools); put Arabic only in text content.
  [judgment]
- Rename after the checksum compare, never before, and log the original
  name beside the new (conform-and-interchange.md).
- Pattern for raw clips: `<date>_<camera>_<roll>_<clip>`, for
  example `20261130_a_r01_c014.mov`.
- Pattern for finished videos follows the creative file pattern in
  file naming conventions of [measurement](../measurement/SKILL.md):
  client code, creative id, format, ratio, language, version, for
  example `rim_c0142_vid_9x16_ar_v2.mp4`. One id per concept; a new
  version per change.
- Versions: `v01`, `v02`; never `final`, `final2`. A version is saved
  when a client sees it or the cut changes by more than a trim.
  Record changes in the version log.
- A finished file's name also carries a status and a date, after the
  creative id: `<client>_<id>_<format>_<ratio>_<lang>_<version>_<status>_
  <date>` (joined with no space), for example
  `rim_c0142_vid_9x16_ar_v03_review_2026-12-06.mp4`.
  Status is one of `draft`, `review`, `approved`, `delivered`,
  `superseded`; the date is ISO (year-month-day), the day the file was
  made.
- One current approved version per destination, in
  `07_delivery/current/`; when a new one is approved the old file moves to
  `07_delivery/superseded/` with its name unchanged. Never overwrite an
  approved master with an unapproved revision; a change is a new version.
- Record a checksum of each approved render in the delivery sheet so the
  file sent can be shown to be the file approved (export-and-delivery.md).
- Metadata beyond the name: a sidecar table (or the application's
  fields) per file with project id, version, status, approver, approval
  date, source clips, licence ids, language, frame rate, destination and
  checksum; embedded title, creator and copyright fields where the
  container takes them.
- Music and fonts keep their licence file beside them with the same
  name plus `_licence`.

## Proxies

- Proxies are small, edit-friendly copies, made inside the editor or by
  a renderer. [S28][S17659] Give them the same file names and timecode as the
  originals so the project can relink. [judgment]
- Make proxies when the originals are heavy (4K, long GOP, high bit
  rate, phone HEVC) or the machine is slow. Otherwise edit the
  originals. [S29][S17658]
- A common intermediate edit codec is the ProRes family, which has
  lighter and heavier versions (Proxy, LT, 422, HQ, 4444). [S27][S17651]
- Do the story, rhythm, titles and sound on proxies. Do colour,
  noise and focus judgement, the final export and the check on the
  originals or the high-quality master; the guide warns that proxies
  suit only basic colour work. [S29][S17658]
- Verify relink without comparing pixels (two encodes never match):
  the frame count, duration, frame rate, start timecode and resolution
  of the proxy equal the original's. Done when all agree
  (conform-and-interchange.md).

## Versions and backups

- Save a project version on every client round and before any big
  change; keep the last three autosaves.
- Back up daily during a project and at hand-off; a backup is
  proven by opening a restored copy once per project. [judgment]
- Keep project files, the EDL and the delivery sheet together.
- Lock the raw folder as read-only after ingest.

## What to keep, per client, for how long

[judgment]; confirm each with the client contract.
- Keep for the contract term plus 12 months: project file, EDL,
  selects log, paper edit, grade notes, title sheet, mix sheet,
  delivery sheet, check report, approvals, licence files, consent
  form ids.
- Keep the masters (ProRes or similar) for 24 months.
- Keep raw originals for 12 months after delivery, or the contract
  term if longer; offer the client a copy at hand-off. Raw
  footage holds faces and voices: store it with access limited to
  the project team.
- Delete proxies and caches at close.
- Anything with a legal hold, a dispute or a regulated-sector
  claim is kept until the client's counsel releases it.
Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Licence records

A licence record exists for every music track, stock clip, font, template,
logo and archive clip, and for every person's likeness or voice. Fields:
- `id`; `asset` (file and what it is); `licensor` or owner;
- `scope` (what use is allowed); `territory`; `duration` (start and end
  date); `media` (channels: organic social, paid, web, broadcast);
- `paid use` (yes or no, and any limit); `editing rights` (cut, recolour,
  resize, re-time, translate); `attribution` wording if required;
  `expiry`; restrictions;
- `evidence` (the licence file or consent form id); `checked by` and the
  date.
Rules and what counts as sufficient are in the
[compliance](../compliance/SKILL.md) pack and video-production
`ugc-and-rights.md` and `music-and-sound.md`. An asset without a complete
record does not go in the cut (final-check.md item 23). Watch expiry: list
expiring licences at each project's close so a live asset is not used after
its date.

## Handing a project to another editor

The hand-over note is done when a new editor could continue with no
questions. Fields: project and client codes; what is done and what
remains; frame rate and resolution; working colour space; where each
of the folders above lives; fonts and plug-ins needed; the title
sheet, the grade notes and the mix sheet; known issues and open
approvals; the next deadline. Test it by following the note on a
second machine.

## Failure modes

- Relink fails after a rename: never rename raw files after ingest.
- Missing fonts, so Arabic titles reflow: store the fonts in
  `03_graphics/`.
- A mixed-frame-rate timeline: set the project to the delivery frame
  rate and convert the outliers once.
- Cloud-only copies that nobody can reach: record who holds the
  access.

## Choosing

- A shoot under a day on a fast machine: edit the originals; proxies add
  a step and a relink risk for no gain.
- 4K, long-GOP or phone HEVC on a slow machine: proxies, with the same
  names and timecode as the originals, relinked for colour and export.
- A client who will receive the project: the hand-over note and the
  folder tree matter more than the proxy codec.
- Backup: three copies, two media, one off site for anything not
  reproducible; a card is cleared only after the checksums match.
- Never judge colour, noise or focus on a proxy, and never rename an
  original after ingest.
