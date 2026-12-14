# One cut-point rule for a whole sequence

Verified: 2026-12-14

Read when a cut "feels random", when some cuts sit on the beat and some
on the movement, or before cutting any sequence of ten or more shots.
The join craft (hard cut, match, J and L) is in
[cuts and joins](cuts-and-joins.md); voice and music priority is in
[cut to voice and music](../playbooks/cut-to-voice-and-music.md). This
file is the rule that makes the joins agree with each other.

## Why it feels random

A viewer cannot name the driver of a cut, but notices when it changes.
Cuts that land on the beat teach the eye to expect the beat; one cut
that lands on a movement, then another on the beat, breaks the
expectation twice. "Jerky" is usually mid-movement cuts; "random" is
usually a driver that changes join by join [judgment].

## The rule

1. Name the driver of the sequence before any cut: speech, music beat or
   action. One sequence, one driver. Priority when more than one is
   present: speech, then beat, then action.
2. Name the tolerance once. On a beat-driven cut a cut moves to the
   nearest beat only within the tolerance in cut to voice and music
   (2 frames there). Past it, the cut does not move: it becomes an
   exception.
3. Cap the exceptions. At most 2 of every 10 cuts may leave the driver
   [judgment]; each one is a declared hold or a cut on action, and
   carries a reason. More than 2 in 10 means the driver is wrong:
   choose the other driver for the whole sequence and recut.
4. Change the driver only at a section break (a new beat pattern, a
   chapter, a drop), and mark the break in the `rough-cut` rhythm
   field. A driver that changes inside a section is the fault.
5. Cuts on action follow the rule in cuts and joins: two to four frames
   after the movement starts, only on a movement the model finished.
6. Write the driver in the rhythm field of every row: "beat", "action",
   "speech", "hold". Done when no row is blank.

## Joining real and generated action

Read when a filmed clip meets a generated one on the same movement (a
pour, a reach, a step) and they differ in pace. [judgment] No primary
editing text is in `sources.md` for this method; it stays `[judgment]`
until one is added.

1. Match speed first: retime the generated clip to the filmed clip's
   pace, within the speed limits of
   [speed and time](speed-and-time.md) (90 to 125 per cent freely; a
   clip below 80 per cent shows stutter). Beyond the limit, choose a
   different take, not a bigger retime.
2. Put the join at the peak of the movement, where motion blur and the
   eye hide small differences in pose and speed; not at the start of the
   movement and not at the rest pose, where every difference shows.
3. Check the two frames either side of the cut at the same position and
   scale in the frame; if the subject jumps, move the cut a few frames
   along the movement or re-frame, never both clips at once.
4. Write in the `rough-cut` row: retime applied, cut frame, the two
   frames checked.

## Audit order for a cut that is already made

Check these joins first, in order; stop at the first that explains it.
1. Joins labelled with no driver: they are the random ones.
2. Cuts that land inside a movement, not after its start.
3. Cuts that miss the beat by 3 to 6 frames: close enough to look like
   a mistake, far enough to miss. Move to the beat or move to the
   action; never leave between.
4. Joins where subject or scale barely changes (under 1.25 times, under
   30 degrees): a jump cut.
5. The first cut: the first two seconds decide, so the driver must be
   clear by the first join.
6. Mismatched speed across a join (filmed against generated action).

## Worked case: Eid film, 12 clips, 11 cuts (fictional brand)

Music-led, no voice. Driver: beat. Audit of the 11 cuts: 7 on beat
within 2 frames; 2 cuts 4 and 5 frames from the beat; 2 on action with
no beat near. Exceptions 4 of 11, over the cap of 2 in 10. Decision: the
two 4 to 5 frame misses move to the beat (167 to 208 ms at 24 fps;
check the movement still finishes); the two action cuts stay and
are declared holds. Result: 2 exceptions in 11, the rule holds, and the
client sees one pattern. The rough-cut rows now read beat, beat, beat,
hold, beat... Done: every row carries a driver.

## When the rule is wrong

- Speech to camera with music under it: speech is the driver; the music
  moves in the mix, not by cuts.
- A film of three sections (calm, build, payoff): three drivers are
  allowed, one per section, with marked breaks.
- A calm Ramadan or Eid film wants holds: slow the cut count before
  adding exceptions.

## Quality gate

Driver named for each section; every row carries it; exceptions at most
2 in 10 and each has a reason.

## Advanced method: weigh a cut before you place it

A cut is weighed against six tests, in this order, and the cut that
satisfies the most (the higher ones first) is placed; one that satisfies
only the lowest is a candidate to remove. [judgment]

1. Emotion: the cut lands where the feeling turns, not where the action
   ends.
2. Story: the new shot gives the viewer something new to know.
3. Rhythm: it sits on the driver (voice, beat or action).
4. Eye trace: the new frame holds the viewer's attention where it was.
5. The plane of the screen: the axis of action and the direction agree.
6. Space: the geography of the place stays readable.

This follows Walter Murch's "rule of six" (emotion first, space last); a
cut may break a lower test for a higher one, never the reverse. The
source held here ([S14]) supports only that emotion comes before
technical continuity; the full order and weights are not read from the
book, so they stay [judgment]. Where generated shots have no true shared
space (the place changes between shots), test 6 drops out and test 4
carries the cut.

## Traps

- Moving a cut to a beat that is a bar late because the grid says so;
  the cut belongs on the beat the voice's last stress lands on.
- Counting exceptions per film, not per section: a calm section and a
  drop section are counted apart.
- Naming "action" as the driver for a talking head.
- Fixing a "random" cut by adding music: the driver is unchanged.

## Choosing

- **Voice as driver** fits an explainer, a testimonial, a founder film;
  the music then moves in the mix, not by cuts.
- **Beat as driver** fits a product film, a reveal, a countdown with no
  voice; it does not fit anything with a spoken claim, which a beat cut
  would split mid-word.
- **Action as driver** fits a movement film (a pour, a sprint, a fight);
  its near alternative, the beat, is rejected unless the action is itself
  rhythmic.
- **Three drivers in three sections** fits a calm, build, payoff film;
  one driver with 2 in 10 exceptions fits everything shorter than 20
  seconds.
- **Retime to match speeds** fits a clip inside 90 to 125 per cent; a
  different take fits anything beyond that.
