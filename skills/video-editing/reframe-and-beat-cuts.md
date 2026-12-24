# Reframing a master edit and cutting on the beat

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when one master edit must leave as 9:16, 4:5 and 1:1, when cuts
must sit on the music, or when a human editor will open the edit. The
order options are `reframe`, `beats` and `handoff` in the reel's
`motion` (the writer's catalogue lists them). Output: the crops, the
beat list and the `.otio` files kept with the order.

## Reframe: the subject decides the crop

1. Shoot and cut the master wide enough for the narrowest crop. A 9:16
   crop of a 16:9 frame keeps a third of its width; a subject wider
   than that third cannot be kept (judgment).
2. Name the subject on the first frame as a box, or say `auto` when it
   is the one thing that moves. A box the order gives is tracked by
   OpenCV on the machine; `auto` is a guess at the biggest mover.
   Done when the subject box is tight on the subject, not on its
   shadow or a crowd.
3. Keep a margin of 6% of the crop clear on every side of the subject
   (judgment; platform interface covers the lower and upper edges of a
   vertical film, so keep captions and faces inside the middle).
4. Smooth the path. A crop that follows every jitter reads as a shaky
   camera; one moving a few pixels a frame over about 0.8 seconds
   reads as a pan. Check the biggest step between frames is under 1%
   of the crop width.
5. Read the refusal, do not override it. When the subject leaves every
   safe crop the order says so: reshoot wider, or re-cut so the
   subject stays smaller in the frame. When one ratio only fails, ship
   the others and say which one was left out and why.

## What fails and how to see it

- Tracker drifts onto the background: the crop slides away while the
  subject stands still. Look at the three frame grabs (start, middle,
  end); the subject must be inside in all three.
- Subject lost for more than 0.4 seconds or on over 15% of frames:
  the order refuses; do not bridge it by hand with a fixed crop.
- Two subjects: name one box. A crop that swings between two people
  is worse than a static wide crop.

## Beats: cut where the music lands

1. Find the beats of the bed before choosing cut times. The order does
   it locally from the audio; a bed with no clear beat (a pad, speech,
   noise) is refused, not guessed.
2. Ask for the cut times you want, in seconds. Each moves to the
   nearest beat if it is within 0.12 seconds; a cut further than that
   is kept where it is and reported, because moving it more changes
   the picture (judgment: 0.12 seconds is about three frames at 24).
3. Offered cut points fall every 4 beats, a bar. Use them to open a
   new idea; use single beats for a cut inside an action.
4. Cuts on the beat read as intended; cuts a few frames after it read
   as late. When a cut looks late after snapping, check the bed's
   first beat is not offset from the picture.

## Hand-off to a human editor

Ask for `handoff` when the client's own editor will finish the edit. The files
are
OpenTimelineIO: the master with its cuts, and one per crop, each with
the beats as green markers, the cut offers as yellow ones and the bed
as an audio track. Media is linked by file name: keep the files in one
folder, and relink if the editor asks. Crop paths are keyframes in the
master's metadata for an editor that wants to rebuild them.
