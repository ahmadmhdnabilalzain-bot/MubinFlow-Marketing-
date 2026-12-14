# Cinema master route

Verified: 2026-12-14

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

## Fitting a 16:9 master into the container

Source 1920 x 1080 (1.78:1). Frame rate 24 fps matches cinema; do not
convert a 24 fps film.

- Flat, pillarbox: place 1920 x 1080 centred in 1998 x 1080: 39 black
  columns each side (1998 - 1920 = 78, halved). No scaling, no loss.
- Flat, fill: scale by 1998 / 1920 = 1.0406, a 4 per cent upscale,
  giving 1998 x 1124; crop 44 rows (22 top and bottom), 3.9 per cent of
  the height. Check titles stay inside the cropped picture.
- Scope: crop 1920 x 803 from 1920 x 1080 (1920 / 2.39 = 803), a loss of
  277 rows, 25.7 per cent of the height; scale 2048 / 1920 = 1.067 (a 7
  per cent upscale) to 2048 x 858. Re-frame every shot; check every
  title, name and face is inside the 803 rows.
- A 4K source is never needed; shoot (generate) at 1920 or above and
  state the upscale in the note. A generated clip at 1920 wide takes
  the 4 per cent upscale without visible loss; the scope fill, 7 per
  cent, is checked on a still at 100 per cent. [judgment]

## Sound

82 dB is a level measured in the room as Leq(m), the same basis a
cinema contractor publishes [S32]; it is not LUFS. The `sound-designer`
mixes to the sales house's number and measures with a Leq(m) meter; the
editor passes the stems and asks for the reading with the file.
A trailer is mixed lower than a feature's loud peaks: ask the sales
house for the ceiling it applies to adverts. [unverified]

## What the editor delivers to the mastering house

A ProRes 422 HQ or uncompressed picture at the container size, 24 fps,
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
- A 1920 file stretched to 1998 with no crop or bars chosen.
- Loudness measured in LUFS and called "82 dB".
- Saying the DCP is accepted.

## Choosing

- **Flat pillarbox (39 black columns a side)** fits a 1920 x 1080 master
  that must not lose pixels; **flat fill (4 per cent upscale, 3.9 per
  cent of height cropped)** fits a film whose titles stay inside the
  crop; **scope (25.7 per cent of the height lost)** fits only a film
  re-framed shot by shot.
- **Do not convert a 24 fps film**; a 25 fps film needs the 24 fps
  conform that the producer's DCP file describes.
- **Ask the house for the current rate card** and write its name and date
  in the `video-deliverable`; the 2023 figures are a record, not a spec.
- **The editor never says accepted, cleared or compliant**; the
  exhibitor's own check accepts.
