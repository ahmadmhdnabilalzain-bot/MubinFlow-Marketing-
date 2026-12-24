# Cover frame

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read to choose and test a cover (the still shown in a profile grid, a
search result or before a film plays). Cover sizes and crops are in
[platform-specs](../../platform-specs/SKILL.md); use its numbers, not
numbers remembered here.

## What a cover is for

It is the first thing seen for a film that is not yet playing, and often
the only thing: a grid shows covers by the dozen. It must say what the
film is, who it is for and why to press, at about 120 pixels wide.

## Choose

1. Pull candidate stills from the locked cut with the suite's `stills`
   mode at 8 to 12 times: frame 0, the hook's peak, the turn, the end.
   Done when you hold at least six candidates.
2. Reject any still with a fault from the catalogue (a hand, an eye
   mid-blink, a half-formed face, lettering) and any still that is
   blurred by motion.
3. Choose the still with a clear subject, one focal point, eyes or the
   product's hero side, space for the cover words, and colour that
   stands out in a grid of its client's other covers.
4. A cover may be a frame that is not in the film: a still made for the
   purpose, passed through the generation plan and the quality reviewer
   like any asset. Say which in the `video-deliverable`.
5. Test it small: shrink to 120 pixels wide and to the grid's crop
   (the centre of a 9:16 frame is seen as 3:4 or 4:5 in some grids), then
   read it with the sound and the title off.

## Words on a cover

- At most seven words (four or fewer is the aim [judgment]), in the
  order's language (5bf), in the safe area of both the full frame and the
  grid crop; real type, not generated.
- The cover words are not the hook's words repeated. Give a second reason.
- A claim on a cover is a claim: it goes through the same check as the
  film's. A regulated client's cover carries no outcome claim.
- A face on a cover needs the same consent as the film.

## When the standard move is wrong

- Frame 0 is the obvious cover but frames are often soft at frame 0 of a
  generated clip: pick frame 24 or later if it is cleaner.
- A cover that matches the profile's colour scheme looks tidy and hides in
  the feed; use one strong contrast with the client's colour.

## Failure modes

- A cover with a person's eyes closed or half-open.
- Words cut off by the grid's crop.
- A cover that promises something the film does not show.
- A cover that is a screenshot with the interface visible.

## What to check first when a cover is not pressed

1. Does it read at 120 pixels wide? If not, the subject is too small.
2. Is it the film's best frame or its first? Try the turn's frame.
3. Does it differ from the client's other covers in colour and subject?
4. Is the promise on it the film's promise? Change the words last.

## Traps

- A cover frame that is the first frame of the film: a title card or
  black.
- Cover words that the grid crop cuts in half.
- A different face on the cover from the one in the film (a generated
  cover of a generated person): the viewer notices.
- A cover that promises a shot the film does not contain.

## Choosing

- **A frame from the locked cut** fits a film whose best frame is
  clean; **a made still** fits a film with no clean frame; it goes
  through the same checks as any asset.
- **Words on the cover** fit a film that needs a hook in a grid; **no
  words** fits a brand with a strong image and a platform that adds its
  own text.
- **One cover for all platforms** fits when the safe area is the
  smallest crop; **a cover per platform** fits when the grids differ
  (3:4 against 4:5 against 1:1).
- **Test small first**: a cover that fails at 120 pixels wide is
  replaced, not sharpened.
