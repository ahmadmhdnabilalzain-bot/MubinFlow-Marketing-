# Playbook: skin and dress

## Trigger

A person is on screen, real or generated, alone or with others, in
any dress: white or black national dress, a uniform, a suit, a gown.

## Inputs

`rough-cut`, `generation-plan` (who is generated and with what
consent), `brand-guidelines`, the shots' readings.

## Steps

1. List every person per shot and name their shade on the Monk scale
   (skin-tone-range). Done when each person has a label, not a guess
   for the group.
2. Read each face: hue, level, chroma. Done when each is inside its
   band or the gap is written down.
3. Read the dress next to the face. White cloth: keep its detail at 85
   to 93 per cent so folds still show; black cloth: keep detail at 3 to
   8 per cent so the edge does not merge with the background
   [judgment].
4. Read the cloth's ceiling first. Cloth clipped at or above 98 per
   cent has no folds left and no grade restores them: pulling it down
   gives flat grey-white. Pull it to 93 per cent, say so, and ask for
   a retake or a wider or shaded shot if the cloth fills the frame.
   If face and white dress compete (a darker face beside a bright
   kandura or ghutra), do not lower the exposure of the frame. Add a
   soft window on the cloth and pull its top down 5 to 10 per cent, or
   apply a highlight roll-off. Done when the face holds its band and
   the cloth keeps folds.
5. If black dress swallows the frame, lift its floor with a soft
   window; keep it from grey. Done when the waveform shows detail
   above the floor and the face is unchanged.
6. Check jewellery and gold: hue stays gold, not lemon or orange.
7. Check on a phone at two brightnesses. Done when faces read in both.
8. Record in `skin`: each person, shade, readings, the moves.

## Decision points

- Mixed light (window and lamps): balance for the face; the room may
  go warm or cool by up to 1,000 to 1,500 K [judgment].
- Someone is lit worse than the others in the generated shot: grade
  them in a window by up to 6 per cent of range; more is a retake.
- Hijab, sheyla and ghutra edges: keep edges clean; do not sharpen
  them to hide a poor matte (send that to the compositor).
- A person looks lighter or darker after the look: undo; the look
  must not change who they are.

## Quality gate

Each person within their bands; no person lightened or darkened beyond
correction; cloth detail kept; phone check passed at both brightnesses.

## Output

The `skin` section of the `grade-pass`.

## Failure modes

- One brightness preset that greys darker skin.
- Lowering frame exposure to save a white garment and losing the face.
- A skin qualifier that flickers on a moving generated face.

## Effort

10 minutes per person per scene.
