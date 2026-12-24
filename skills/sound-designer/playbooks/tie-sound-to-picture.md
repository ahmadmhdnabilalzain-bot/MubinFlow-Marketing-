# Tie sound to picture and keep approved music

Read when a late cut moves a shot, or a client says "keep the music as
approved, change only that".

**Inputs:** the composition or cut list, the approved stems.
**Output:** a new mix in which only the asked sound moved.

## Choosing

- The cut moved and the sounds are effects: tie them to clips below.
- The music was approved: freeze it, then change only what was asked.
- Two versions are being compared: level them first.

## Tie each effect to a named event

1. Name the picture event, not the time: the clip that lands, the card
   that opens. In the studio a sound event takes `"at": { "clip":
   "count", "plus": 0.2 }`: the clip's first frame plus 0.2 s. [S50002]
2. Move the clip and its sound moves with it; no other sound and no
   music changes. A sound written as a bare time does not follow. [S50002]
3. Choose what the event is aligned to: the sound's onset, its loudest
   point, or free phrasing for a swell. A hit's peak meets the landing.
   [S50002][judgment]
4. A sound baked into one effects file cannot be moved alone: keep
   each accent as its own event. [S50002]

## Freeze what is approved

- After approval, record each music stem's hash (`freezeStems` in
  `packages/audio-check`) and check it before the next version leaves
  (`changedStems`). A named stem that changed is a failed check, not a
  remark. [S50002][judgment]
- Every version is written to a new folder; the approved one is never
  overwritten. [S50002]

## Compare versions at equal loudness

A louder version sounds better to everyone. Before anyone chooses, bring
both to the level of the quieter one by gain only (`equalLoudness`),
never by compressing, and play the same span of each. [S50002]

## Report

- **Failed:** a changed frozen stem, a true peak over the ceiling, a
  wrong length, silence. The version does not leave. [S50002]
- **Remark:** low-end build-up, a sudden level jump, a long quiet gap:
  judged against what the piece intends. [S50002][judgment]
- **Not run:** say which check had no input; it is never counted as
  passed. [S50002]
- Say "measured", never "heard", unless a person listened; name who,
  which file and which seconds. [S50002][judgment]
