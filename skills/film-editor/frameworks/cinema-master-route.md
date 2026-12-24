# Cinema master route

Verified: 2026-12-24

**Advice only: not a service we sell.** No agent offers a cinema master.
Films we make are 1920 wide at most (5ay), so we make no 2K container
(1998 or 2048 wide) and no scope version.

Read when a film goes to a cinema screen as a pre-roll, a trailer or an
advert. This is for cinema only: social, YouTube and paid social are made
at each network's own best upload size and take none of these numbers.
The editor prepares the file and the numbers; a cinema mastering house
makes the package; the exhibitor's own check accepts it. The editor never
says a film is accepted, cleared or compliant.

## What the sales house states

One UAE cinema sales house's rate card gives: one DCP (Digital Cinema
Package) for each location; picture 1998 x 1080; sound in Dolby Stereo at
a maximum of 82 dB [S31]. That page is dated 2023: ask for the current
one and write the name and the date in the `video-deliverable`. 1998 x
1080 is the 2K flat container (1.85:1); scope (2.39:1) sits at 2048 x 858
in 2K. The format's own standard is the DCI specification [S29]; the
exhibitor and the house say which container the circuit wants [unverified].

## A 16:9 master and the container

Source 1920 x 1080 (1.78:1), 24 fps, which matches cinema: do not convert a
24 fps film. We hand over the 1920 x 1080 master as it is. Fitting it into
a wider container (flat 1998 x 1080 or scope 2048 x 858) is the mastering
house's work on its own package; we do not scale, fill or re-frame our film
past 1920 wide.

## Sound

82 dB is a level measured in the room as Leq(m), the same basis a
cinema contractor publishes [S32]; it is not LUFS. We have no Leq(m) meter: the
`sound-designer` notes the sales house's number on the mix, the mastering
house measures it on its stage, and the editor passes the stems and asks
for the reading with the file.
A trailer is mixed lower than a feature's loud peaks: ask the sales
house for the ceiling it applies to adverts. [unverified]

## What the editor delivers to the mastering house

A ProRes 422 HQ or uncompressed picture at 1920 x 1080, 24 fps,
no burnt-in captions unless the brief says so; a textless version; the
stems and the mix; a still of the first frame and the last; a note of the
container, the crop applied and the loudness reading; the licence rows
(see the [rights scope check](../checklists/rights-scope-check.md)). The
house returns one DCP per location; encrypted packages need a key per
screen [unverified].

## Lead time and approval

Ask the sales house for its lead time (a secondary page says seven to ten
working days before launch [unverified]) and for any content approval
the [compliance](../../compliance/SKILL.md) pack names before mastering.

## Failure modes

- A social 9:16 file sent as a cinema master.
- A film scaled or cropped past 1920 wide by us.
- Loudness measured in LUFS and called "82 dB".
- Offering this as a service; saying the DCP is accepted.

## Choosing

- **Do not convert a 24 fps film.**
- **Ask the house for the current rate card** and write its name and date
  in the `video-deliverable`; the 2023 figures are a record, not a spec.
- **The editor never says accepted, cleared or compliant**; the
  exhibitor's own check accepts.
