# Read a film's editing style

Read when a client says "edit it like this one" or sends a reference.

**Inputs:** the film file they may show us, its film notes, the brief.
**Output:** a one-page style note: what to keep, what may change.

## Rules

- Learn the grammar only: pace, joins, where text sits, colour, how
  loud and when it hits. Never the words, script, characters, faces,
  music, logo or one-off graphics. [S50003][judgment]
- Figures come from code; what is seen or heard comes from the film
  notes. Keep the two in separate lists; where they disagree, measure
  again, never average. [S50003]
- No frames of the film go to a model call: read the notes and the
  numbers. [judgment]
- If the look belongs to another creator, the note says so and names no
  one in the finished piece. [judgment]

## Measure by code

Run each on a copy of the file, and write the number with its command.

1. Cuts and shot lengths. Cut times:
   `ffmpeg -i F -an -vf "select='gt(scene,0.3)',showinfo" -f null -`.
   Shot lengths are the gaps between them: report cuts per minute, the
   median, the shortest and longest, and the cuts in the first 3 s.
   The detector misses dissolves and wipes: check those in the notes.
   [S50003][judgment]
2. Joins. Mark each cut as cut, flash, dissolve or wipe from the notes;
   a flash shows as one very bright frame in `signalstats`. [judgment]
3. Text place. The share of time with words on screen and the band they
   sit in (top, middle, lower third) from the notes' positions.
   [S50003][judgment]
4. Grade. `ffmpeg -i F -vf "signalstats,metadata=print" -an -f null -`
   gives YAVG, SATAVG and the low and high luma per frame: report the
   median and the range by scene, since a night and a day set differ.
   [S50003][judgment]
5. Loudness. `ffmpeg -i F -af ebur128=peak=true -f null -`: integrated
   LUFS and true peak. [judgment]
6. Hits. Peak level every 0.1 s, resampled first so the window holds
   at any rate:

```
ffmpeg -i F -vn -af "aresample=48000,asetnsamples=4800,\
astats=metadata=1:reset=1,\
ametadata=print:key=lavfi.astats.Overall.Peak_level" -f null -
```

   Count a window that jumps 6 dB or more over the one before; note the
   share of cuts with one within 0.1 s. It finds strong accents, not
   soft ones under a bed: say so. [judgment]

## Read from the film notes

- The opening picture, and the times of the first caption and cut.
- Caption layer: word, phrase or line; weight, case, colour, entrance,
  timing against speech.
- Camera moves and what each follows (a punch line, a reveal).
- What each sound follows and what it is; a level is not a name.
- How it ends: card, loop or call to action (the shape, not words).

## Write the style note

1. **Must keep:** three to six traits, ranked, each with its evidence
   (a figure, or a time in the notes). [S50003]
2. **Safe to change:** topic, palette within limits, music, faces.
3. **Cannot reproduce:** what our footage or tools cannot match.
4. **Targets:** the figures above as ranges, for the check.

## Check our own edit

Measure our export the same way and set it beside the targets. A short
film moves a lot on one cut, so read the watching note on pace too. Fix the
note
when it was wrong, the edit when it was not. [S50003][judgment]
