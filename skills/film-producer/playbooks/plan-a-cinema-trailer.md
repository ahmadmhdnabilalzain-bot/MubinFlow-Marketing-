# Playbook: plan a cinema trailer

Verified: 2026-12-14

## Trigger

A client asks for a trailer, a teaser or a TV spot: for a film, a
series, or a brand launch shown as a film. Not for a social reel
with a trailer feel: that is a normal plan (`write-the-production-
plan.md`).

## Inputs

`creative-brief`; `video-brief` signed off; the client's footage or
the statement that none exists; the film's stated age rating and
release date; `arabic-brand-sheet` for any Arabic title or voice;
the estimate from the host. Standards: `frameworks/studio-standards.md`.

## Steps

1. Name the case. A: the film exists and the client supplies footage;
   you plan the edit, titles, sound and versions. B: no footage; the
   trailer is a concept piece made from generated shots; every shot
   is a generated or composite row. Done when the plan says A or B.
   Case B is labelled to the client as made with generation
   (`compliance` pack, `ai-generated-content.md`).
2. Write the log line and the promise: one sentence, one emotion.
   Done when a stranger could repeat it after one viewing.
3. Fix the length from the destination. Cinema pre-show: 2 min 00 s to
   2 min 30 s at most, the MPA's own ceiling being 2 min 30 s [S1].
   Online main: up to 3 min is tolerated, but plan the cinema cut
   first [S1]. Teaser: 20 to 30 s [S2]. Done when each length has a
   destination.
4. Build the three acts on a time map [S1]. For a 2 min 08 s trailer:
   - Act 1, 0:00 to 0:42: world and premise. About 12 shots. One
     shot every 3 to 4 s. A silence of up to 1.5 s before the act ends.
   - Act 2, 0:42 to 1:25: the story drives and breaks. About 22
     shots. One shot every 2 s. Ends on the dramatic climax.
   - Act 3, 1:25 to 1:58: the montage on the signature music [S1].
     About 26 shots, one every 1.0 to 1.3 s, rising to the peak.
   - Title and end card, 1:58 to 2:08: the title, the date or "coming
     soon", the billing [S1]. Hold 3 s.
   Shot counts are planning figures [judgment]. Done when every second
   is in an act and the counts sum to the shot list.
5. Plan what the trailer withholds: the last third of the film's story
   and the final image never appear [judgment]. Done when a "kept
   back" line names them.
6. Design the sound, row by row, before the picture (`frameworks/
   studio-standards.md`, sound numbers). Rows: music (a track with a
   rights record, or generated with its commercial-use record),
   effects hits and risers, voice-over if any (Arabic and English
   versions are two tracks), and silences with their lengths. A
   modern trailer often drops the narrator and carries the story on
   dialogue lines and titles [S1]. Done when each beat has its sound
   row and the loudest moment is named.
7. Choose the look: format, lens family, light ratio and colour
   temperature, once (`frameworks/format-and-look.md`). Cinema
   frames: Flat 1.85:1 or Scope 2.39:1 [S4]; 24 fps [S4][S11]. The
   plan carries one chosen format, the reason, one named signer (the
   `creative-director`) and a date. An undecided format is a decision
   with a default, never a pending row. Choose the format the exhibitor
   and the footage both support; if unknown, plan Flat and name the cost
   of Scope (a 2.39:1 frame is cut from 16:9: 74 per cent of the
   pixels [judgment]). Versions follow the choice. Done when every shot
   row shows the look block's values and the signed choice is dated.
8. Assign a route to each shot: generate, film, composite. Faces,
   lettering and logos are not left to a model
   (`generation-specialist`, `fault-catalogue.md`). Done when no row
   is blank.
9. Budget attempts per shot class (`frameworks/takes-and-attempt-
   budget.md`). Whole attempts per shot from the cost sheet (3:1 for
   hero shots at a 0.9 first-pass aim is four takes). Each step has
   two attempts at most; the piece never passes twice its estimate.
   Done when the sum of declared steps equals the estimate.
10. Plan the versions from the master: see the table below. Markets:
    UAE only; foreign rows are removed, not priced, and the version
    count is UAE-only. Done when each version has a length, a ratio,
    a language and a destination.
11. Plan the band card: the plan leaves a 3 s slot for the card the
    distributor attaches. Its wording is the issuer's [S3]; the plan
    never writes "approved" on a card it did not receive. Done when
    the slot exists or the line says "online only".
12. Plan the delivery: social versions at the delivery profile's best
    size; a cinema file only when the client's brief asks in writing,
    as a DCP-ready master: 2K (never 4K), Flat or Scope, 24 fps, JPEG 2000
    picture with 24-bit PCM audio [S4][S5]. The package itself is the
    Film Editor's. Done when each file has a size and a recipient.
13. Score the plan, list the rights and send it to review and to the
    Creative Director. Done when the plan score and the rights table
    are in the plan.

## Versions from one master (2 min 08 s example)

- Main trailer, 2 min 08 s, 1.85:1 or 2.39:1, English or Arabic
  titles: online and cinema.
- Cinema cut, 2 min 00 s: the main with act 1 trimmed by 8 s.
- Teaser, 30 s, with a 5 to 10 s opening bumper [S1][S2].
- TV spot, 30 s and 15 s, 16:9 [S1] (30 to 60 s is the usual).
- Social bumper, 6 s, and a 9:16 cut of 30 s (delivery profile).
- Arabic and English: separate title cards and separate voice
  tracks, never an overlay of one on the other.

## Decision points

- Footage exists for under half the runtime: case B for the rest;
  do not generate what a camera has already got.
- The estimate cannot carry 60 shots at two attempts: cut to the 40
  shots that carry the three acts; fewer, longer shots in act 1.
- A shot needs a face on screen for over 2 s: composite or film it.
- No release date from the client: the end card reads "coming soon".
- The film is rated for adults only: plan a green cut with no
  restricted content as the master; a red cut is a second edit [S3].

## Quality gate

The eight gates of `frameworks/studio-standards.md` pass; shot counts
sum; the time map covers every second; the versions come from one
master; each hit and silence has a row.

## Output

A `production-plan` (`templates/production-plan.md`) with the time map
and the version table in it. The `generation-specialist` makes the
generation-plan from it after sign-off.

## Failure modes

- Showing the whole story: the kept-back line is empty. Add it.
- A cut-down with new music: it is a second master and a second cost.
- Act 3 with no signature music row: the montage has nothing to land on.
- A teaser that explains: it should say only that the film is coming [S2].
- A card marked approved that the distributor never issued.

## Worked mini-example

"Salt Road" (Mizan Pictures, invented): case B for 14 plates (dust
storm, night souk, a fall, a truck), the rest supplied footage. The
generation plates are costed in the generation-specialist's
`examples/glass-ferry-trailer-plates.md`; this plan adds the time map
above, the sound rows (music at act 3, a 1.2 s silence at 0:41, a
braam hit at 1:25) and the versions list.

## Effort

Two hours for a teaser; half a day for a trailer with versions.

## Traps

- Generating what a camera already got.
- A release date promised by the plan: the end card reads "coming soon"
  until the client gives one.
- A single cut for a film rated for adults and a general audience.
- Sixty shots at one attempt each.

## Choosing

- **Case B (footage plus generation)** fits footage for under half the
  runtime; **all footage** fits more; do not generate what exists.
- **Forty shots that carry three acts** fits an estimate that cannot hold
  sixty at two attempts; fewer, longer shots go in act 1.
- **Composite or film** fits a face on screen for over 2 seconds.
- **A green cut as the master, a red cut as a second edit** fits an
  adult-rated film [S3].
