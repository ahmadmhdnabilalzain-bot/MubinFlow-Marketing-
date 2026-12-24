# Choosing takes

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when logging footage, picking between takes or judging coverage.
Output: a selects log ([artifacts-picture.md](artifacts-picture.md)).
Inputs: transcript, frames, clipping and silence data
([inputs.md](inputs.md)).

## Rule order

Grade every take in this order and stop at the first rule that decides.

1. **Meaning**: does the take say or show the thing the paper edit
   needs, with no claim the client cannot support? If not, `R`.
2. **Performance**: how a line sounds needs ears, so the agent
   proposes from proxies; `viewer-or-check` confirms.
   Proxies from input 11: words per second and pause lengths per take
   (a slower rate near the median and fewer pauses over 1.2 s suggest
   control), and transcript confidence. [judgment] Prefer the lower,
   slower, more specific delivery over the louder one.
3. **Fixable flaws**: noise, hum, a soft clip, a small exposure error,
   a white balance drift. Fix these later; they do not outrank
   performance. [judgment]
4. **Unfixable flaws**: a clipped voice, a missed focus on the eyes,
   a head cut off, a person walking through frame, a visible
   brand that is not the client's. These outrank performance.
5. **Edit-friendliness**: a clean start and end, a pause of 0.5
   second before and after, no overlap with another voice. [judgment]

## Performance against technical flaws

- When the viewer's report or the automated check confirms (`viewer-or-check`)
  that a
  clean take reads flat and another has real energy and a fixable flaw, the
  energetic take wins: viewers forgive noise and do not forgive reading.
  [judgment] The agent cannot hear which is which.
- Never choose a take on audio defects that a clean-up can remove if
  the other take has better meaning. Choose the other take only when
  the defect is on the unfixable list in dialogue-cleanup.md.
- A take whose best line is in take 3 and whose best end is in take 5
  is two selects, not one. Log both and note the join.
- When two takes tie, take the later one: the speaker has settled and
  the last take usually has the most control. [judgment]

## What makes a take usable

Judge from the inputs. Each line names its input.
- Words match the script or the paper edit within the allowed change
  (transcript).
- No false start in the first 0.5 second and no trailing word after the
  final beat (transcript timing).
- Eyes visible and in focus on the main speaker at the key line
  (sampled frames at that time).
- No clipping run longer than 3 consecutive samples at full scale on
  the voice (clipping detection). [judgment]
- Silence gaps between phrases are under 1.2 seconds unless the pause
  is the point (silence detection). [judgment]
- Same wardrobe, light and set across takes that will be joined
  (frames at the join).
- Number, price, date, name and phone read correctly; check each
  against the brief before any other grading.

## Coverage

Coverage is the set of shots that lets you cut without a jump: wide,
medium, close of the speaker; the object; the hands; the place; reaction
or cut-away.

- Count the shots per beat in the paper edit. A beat with one shot
  and no cut-away cannot lose a word without a jump.
- Minimum for a talking-head piece: two framings of the speaker and
  three cut-away shots per 30 seconds of speech. [judgment]
- Minimum for a product piece: a wide, a hero close, a hand or use
  shot, and a clean end frame with room for text. [judgment]
- Note cut-aways that show something the speaker says; those can
  hide a trim and prove a claim at once.
- If coverage is short, go to problem-solving.md before assembly.

## Worked case
 Rimal Roastery, 3 takes of the line "We roast on Monday and ship on Tuesday".
Take 1: clean (SNR 30 dB), 2.1 words/s, three pauses over 0.5 s. Take 2: SNR 24
dB, a breath noise before "Tuesday", hum at 100 Hz, 2.8 words/s, one pause. Take
3: stumble on "ship", clipping. Provisional grades: take 3 `R` (unfixable:
clipping, stumble); takes 1 and 2 both `A`, flags `viewer-or-check` for
performance, because nothing measured says which is better delivered; take 2's
breath and hum are fixable (dialogue-cleanup.md). The viewer's report or
`audio-check` judges both and the log records the choice and the reason.

## Failure modes

- Choosing the take with the best picture for a line whose audio is
  poor: audio decides first for speech. [judgment]
- Deleting rejects: keep them in the project; a better take may be
  needed after a legal change to the words.
- Choosing by transcript confidence: a high score means clear audio,
  not good delivery; mark `viewer-or-check` on any key line.

## Choosing

Craft practice [judgment]; confirm against the brief.

- Two takes, one performed better and one technically cleaner: the
  unfixable flaw rule decides; a fixable flaw loses to performance.
- A line that must say what a claim supports: meaning first; a lovely
  take with an unsupported claim is rejected.
- No clean take of a line: build it from two takes at a pause, or cover
  the join with a cutaway; do not stretch a bad take.
- A testimonial: choose the take with the most specific detail, not the
  loudest, and keep a hesitation that is the point.
- Many takes of one shot: sample three, decide on the rule order, stop;
  more review time rarely changes the choice.
