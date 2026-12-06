# The product, and the hook frame

Read when planning the first seconds of any piece, and when the piece
must show a product or a mark that is not available as a file. The
case behind it: a 15-second advert for a coffee roaster never showed
a bag, a cup or the real mark, and opened on an abstract oval. Brand
motion principles are the creative director's; stills of the product are
the photographer's or the client's; generated product video is in
[media-generation](../media-generation/SKILL.md).

## The rule

The product, or the brand's real mark if the product cannot be shown,
is seen large inside the first 2 seconds (60 frames at 30 fps), unless
the idea forbids it. A deliberate reveal (a teaser) must say so in the
spec's header, and then the mark is on screen from frame 0 and the
product by 40 per cent of the piece's length. [judgment]

"Large" is the scale rule of
[vertical-composition.md](vertical-composition.md), item 2: the hero
floor when the product is the hero, the lower product floor when it
is shown beside another hero. The numbers live there only.

## The hook frame

Frame 0 must say something by itself: it is the thumbnail, the autoplay
still and what a muted viewer sees first. The first-frame rule for a
still ad is the graphic designer's `small-screen` framework and the
cover shown before play is its `covers-thumbnails` framework (grid
crops are in platform-specs): stills there, motion here.

1. **Subject present**: a recognisable subject, large, not an abstract
   shape. A bean that could be an oval, a pebble or a leaf says nothing.
2. **Words present**: the hook text already in place at frame 0, at
   the hook band ([type-led-pieces.md](type-led-pieces.md)), not animating in.
3. **Brand cue present**: the real mark at its minimum size or more.
4. **Cover test**: show frame 0 alone, muted, for one second. A viewer
   can say what is offered and by whom. Write the answer in the spec; if
   it cannot be written in one sentence, the frame fails.
5. **Grid crop**: the centre 1:1 (y 420 to 1500 on 1080 x 1920) carries the
   subject and the hook, because a profile grid crops to it. Where the
   hook sits when this and the safe zone both apply is decided in
   vertical-composition.md ("Where the hook goes").
6. **Quarter size** (270 x 480): the subject and the hook still read.

Measure from frame 0: hook height as a share of frame height; subject
area; mark width; text contrast; the crop test. The first moving frames
(f1 to f12) change something small: the hook is not animating
in from nothing.

## Drawing a product honestly in code

Best: use the client's own photograph or packshot as the product, cut
out, and let code supply light, shadow and motion. Draw it only when no
usable picture can serve (a turn, a pack opening, a reveal in
parts); then:

1. **Source**: the client's photograph and any packaging artwork. If neither
   exists, stop and ask; do not invent a bag. A stand-in is labelled
   "stand-in" on the open list and never released as final.
2. **Proportions**: measure width to height, the cap, handle, seams and
   folds from the photograph; the drawn silhouette matches within 2 per
   cent.
3. **Colour**: sample the main colours from the photograph (not from
   memory) and the brand sheet; use them as hex values; tones for light
   and shadow are derived from them
   ([depth-and-richness.md](depth-and-richness.md)).
4. **Label and mark**: placed from the supplied artwork, never redrawn. A
   mark that exists as a file is used as that file. A mark that does not
   exist as a file is a stand-in, labelled, and the open list asks the client
   for the file.
5. **Features**: every feature drawn exists on the product; none added;
   the count of visible features is the photograph's.
6. **Overlay test**: render the drawn product at the photograph's size and
   compare: silhouette overlap (intersection over union) at least 0.92 and
   mean colour difference of the body within 6 per cent per channel.
   [judgment]
7. **A person at the client** confirms it looks like their product
   (`held for a person`).
A product shown wrongly is a hard gate on the scoring sheet.

## Worked example

Rimal Roastery. Case: bean, drum, box, door; no bag, no cup, drawn
stand-in marks. Now: frame 0 shows the client's bag photograph cut out,
520 px wide, 48 per cent of the frame's width and 17 per cent of its
area, standing on a tan floor, with the hook "Roasted / Monday." at 160 px
over a ghost bean, and the real mark file top left at 160 px wide.
Cover sentence: "A coffee roaster says its coffee is roasted
on Monday." The bean, drum, box and door are kept as supporting shots; the
box is redrawn from the bag-and-box photograph with the overlay test
(IoU 0.94, colour within 4 per cent). The mark as a file is not on
record: the spec's open list asks Rimal for it, and the stand-in is
labelled.

## Failure modes

- A piece about coffee that never shows the coffee.
- An abstract opening because "it will animate into meaning".
- A product drawn from memory with a wrong cap or proportion.
- A redrawn logo shipped as the real one.
- Hook words that fade in over a blank first frame.
