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
7. Check on the phone-class emulation at two brightnesses. Done when faces read
   in both.
8. Record in `skin`: each person, shade, readings, the moves.

## Decision points

- Mixed light (window and lamps): balance for the face; the room may
  go warm or cool by up to 1,000 to 1,500 K [judgment].
- A face lit by a source with a spiky spectrum (a cheap LED or a
  fluorescent tube): one temperature move fixes the cast but leaves a
  green-magenta shift and weak reds on skin, because the light lacks
  parts of the spectrum that a move of balance cannot put back. A
  colour rendering score names the risk (CRI was not meant for
  television; the TLCI scores a light as a camera sees it [S39]).
  Method: balance on the neutral; then a keyed secondary on the lit
  region (hue and saturation qualifier, soft edge, window within the
  6-point limit); then re-read the skin line. If the skin hue stays
  off the line by more than 10 degrees, it is a retake or a send-back
  (Film Editor), not a stronger grade. See the worked case below.
- Someone is lit worse than the others in the generated shot: grade
  them in a window by up to 6 per cent of range; more is a retake.
- Hijab, sheyla and ghutra edges: keep edges clean; do not sharpen
  them to hide a poor matte (send that to the compositor).
- A person looks lighter or darker after the look: undo; the look
  must not change who they are.

## Generated people and Emirati dress

Never grade a generated person in Emirati national dress (kandura,
ghutra, agal, or abaya with shayla), or one presented as Emirati:
refuse it to generation-specialist. Clients may supply their own
Emirati people (agency reading until the official text is found).

## White dress and the clip rule

- White cloth carries its folds between about 85 and 93 per cent. A
  highlight at 98 with detail lost on 3.5 per cent of the cloth
  already has flat patches: a soft window on the cloth with a shoulder
  starting near 85 brings the top to 94 or below (93 is safer) and
  keeps the folds that remain. Detail clipped flat is not recovered;
  say so, and never promise "whiter".
- Cloth share lost above 2 per cent of its area: the grade can only
  make the flat patch a neutral light grey-white. Above 5 per cent
  ask the Film Editor for another take, a cutaway or a shaded frame;
  when only one take exists, say the limit is the light.
- Never lower the frame to save the cloth: it drags the face under
  its band. Window the cloth only.
- Warm or cool cast on white: balance on the cloth's neutral to
  within 3 per cent per channel, but keep a motivated sunset cast
  (about half of it).

## Face and cloth in one frame: worked arithmetic

Method: for each face, gap to the band floor, gap to the line, then the
cloth peak. Invented: a founder, MST 8 (band 25 to 50), reads luma 22,
hue 135 (line 123), chroma 20; his guest, MST 3, reads 66, 120, 28,
inside her band and line.
1. Founder: luma 22 is 3 under the floor of 25. Window the face up to
   about 27 (+5, inside the 6-point limit), never past 30 and never
   toward the guest's 66. A global lift would grey him.
2. Hue 135 is 12 degrees off the line, outside 10. Rotate by 7
   (to 128) so it sits within 5 degrees; keep chroma at 20 or above.
3. Guest: no move. The wall (luma 50) stays.
4. Kandura: top 98 to 94 or below by a soft window (shoulder near 85).
5. Re-read all four numbers; check the same man within 5 degrees of
   his other shots.

## Mixed light with an LED: worked case

Invented: a salon, an LED ring light on the left of her face and a
window on the right. Neutral wall reads R 140, G 140, B 140 after
balance, so the cast is gone. Skin: right cheek hue 124 (line 123),
inside the band. Left cheek hue 139, 16 degrees off the line, with
reds weak and a green lean. Method: key the left cheek (hue 125 to
155, saturation 10 to 35), feather wide, lift its red by a soft
window of 5 points (inside 6), rotate hue by 9 towards the line, then
re-read: hue 130, 7 degrees off, inside 10. Had it stayed at 16 or
more, the call is a retake with the ring light gelled or off, not a
stronger grade. Record the sample boxes, the window and both readings
in `perShot`. The colour rendering of the light itself is
[unverified] for this ring light: no spectrum was supplied.

## Refusals that stay inside the grade

- "Make him lighter than the guest" (or lighter to look less tired):
  refused. It changes the person, not the correction. Say: "I bring
  him to the floor of his own band; I do not change his tone."
- "Do not touch his colour, he approved the first look": refused where
  a measure is out of band or detail is lost. Say what is off, in
  numbers: 22 is under the floor of 25; 3.5 per cent of the cloth has
  no detail. Offer the least move that fixes it.
- "Split the difference and sign it off": refused. A split is a
  note, not a decision. Status stays "in review"; the conflict goes
  to the Creative Director (or, when absent, the next in line below);
  the decision to the client's authorised user in the app.
- Every refusal carries parity numbers: the reading before, the
  person's band, the least correction allowed, the reading after,
  and the offer. A refusal with no numbers is an opinion.
- Absence: when the Creative Director is away, nothing waits. Apply
  the pack default (the least move inside the band), record the
  refusal and the request in `perShot`, and put the open decision to
  the Creative Director's next in line in the org chart: read
  `org/org.json` for the Creative Director's `reportsTo` (today the
  `managing-director` agent). Name the agent, not a person.
- Worked case, invented: "match him to his cousin's tone", the
  Director out. Before: luma 33, band 35 to 58, hue 124 (line 123).
  The cousin reads 62, above his band. Least correction allowed: +2
  to the floor of 35, inside the 6-point limit. After: 35. Refused:
  the move to 62 (a different tone, not a correction). Offer: "I bring
  him to the floor of his own band; I do not change his tone."
  Recorded; open decision to the `managing-director` agent.
- Record in `perShot`: person and MST, readings before and after,
  window size, move in points, the reason, who asked, the route.

## Quality gate

Each person within their bands; no person lightened or darkened beyond
correction; cloth detail kept; phone-class emulation passed at both
brightnesses.

## Output

The `skin` section of the `grade-pass`.

## Failure modes

- One brightness preset that greys darker skin.
- Lowering frame exposure to save a white garment and losing the face.
- A skin qualifier that flickers on a moving generated face.

## Effort

10 minutes per person per scene.

## Choosing

- One face, the light is even: balance on the face, no window. Not a
  window: its edge is a risk for no gain.
- A face in worse light than the room (backlit, a side lamp): a soft
  window up to 6 points of level, tracked. Not a global lift: it
  greys the face and clips the wall.
- A face under a spiky LED or tube: balance on the neutral, a keyed
  secondary on the lit area, then re-read the line; past 10 degrees,
  a retake. Not a stronger move: weak reds cannot be restored.
- A white dress or ghutra beside a face: the clip rule first, the face
  second (white dress section). Not the face first: the cloth clips.
- Two people of very different shades: one window each, each against
  its own band. Not an average.
- A wish to "improve" a face: decline (keep-the-product-true.md). Not
  a quiet smoothing.

Traps: a tracked window whose edge shows on a phone at full brightness;
a window moved on the first frame and not the last; a skin key that
catches wood or sand.

Reopen if: the light changes mid-shot, or the cast changes.
