# The product, and the hook frame

Verified: 2026-12-14

Read when planning the first seconds of any piece, and when the piece
must show a product or a mark that is not available as a file. The
case behind it: a 15-second advert for a coffee roaster never showed
a bag, a cup or the real mark, and opened on an abstract oval. Brand
motion principles are the creative director's; stills of the product are
the photographer's or the client's; generated product video is in
[media-generation](../media-generation/SKILL.md).

Fits: planning the first seconds of any piece, and a piece that must show a
product or a mark that is not available as a file.

Not for: brand motion principles (the creative director's), stills of the
product, or generated product video (media-generation).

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

## A built product must be the client's product

Whatever the route (the client's photographs or footage, a lit
three-dimensional model, a drawn product, a generated shot built on
the client's pictures), the product on screen is the client's own, as
it is. A built product is judged on two things: that it is true to the
client's product (the steps below), and that its craft stands beside
the references (code-or-generation.md): light, shadow and material,
depth of field, motion blur, weight, pacing, clean edges, colour and
finish. Until both hold it is a layout animatic: it fixes the
product's scale, timing and position in the frame, and is labelled so
on the spec. Illustration is a finished route where it is the brand's
documented style (the guidelines say so in words).

What a finished piece needs for each part, by whichever route:

- The product (a pack, a cup, a box): modelled, lit and shaded from the
  client's photographs and artwork, or the photograph cut out, or
  footage, or a shot built on the client's pictures.
- Floor, light and shadow: a lit floor with a contact shadow that
  matches the light, or the photograph's own.
- Steam, smoke, liquid, hands, a door, a scene: simulated with real
  physics and finished, or footage, or a generated shot; the route is
  chosen for the job and written on the sheet.
- A mark: the client's logo file.

Where only a layout animatic exists, say so on the spec and on the
piece, and put the missing material on the open list with who supplies
it. Whatever the route, the product's truth follows these steps:

1. **Source**: the client's photograph and any packaging artwork. If neither
   exists, stop and ask; do not invent a bag. A stand-in is labelled
   "stand-in" on the open list and never released as final.
2. **Proportions**: measure width to height, the cap, handle, seams and
   folds from the photograph; the silhouette matches within 2 per cent.
3. **Colour**: sample the main colours from the photograph (not from
   memory) and the brand sheet; use them as hex values.
4. **Label and mark**: placed from the supplied artwork, never redrawn. A
   mark that exists as a file is used as that file. A mark that does not
   exist as a file is a stand-in, labelled, and the open list asks the client
   for the file.
5. **Features**: every feature drawn exists on the product; none added;
   the count of visible features is the photograph's.
6. **Overlay test**: render the product at the photograph's size and
   compare: silhouette overlap (intersection over union) at least 0.92 and
   mean colour difference of the body within 6 per cent per channel.
   [judgment]
7. **The client** confirms it looks like their product (the client's
   own approval; the viewer frames compare it first).
A product shown wrongly is a hard gate on the scoring sheet.

## Worked example (a layout animatic, then the finish)

Rimal Roastery. The case: a bean, a drum, a box and a door drawn in
vector; no bag, no cup, drawn stand-in marks. This animatic places the
bag: frame 0 holds a slot for the bag, 520 px wide, 48 per cent of the
frame's width and 17 per cent of its area, standing on a tan floor;
the hook "Roasted / Monday." at 160 px; the mark slot top left at 160
px wide. Cover sentence: "A coffee roaster says its coffee is roasted
on Monday." The finish: the bag modelled and lit from the client's bag
photographs (or the photograph cut out), with a soft key light, a
contact shadow on the floor and a shallow depth of field; beans that
fall with weight, bounce and settle under a physics step, with motion
blur at the shutter angle of the piece and eased timing; the mark slot
takes the client's logo file. The route for each shot is written on the
sheet with its reason. The open list asks Rimal for the bag
photographs, box photographs and the logo file. The finished piece is
then laid beside its references by a blind model viewer; until then it
has no score for craft.

## Failure modes

- A piece about coffee that never shows the coffee.
- An abstract opening because "it will animate into meaning".
- A product drawn from memory with a wrong cap or proportion.
- A redrawn logo shipped as the real one.
- Hook words that fade in over a blank first frame.
- A product with cheap craft delivered as a finished film, on any
  route ([code-or-generation.md](code-or-generation.md), failure modes).

## Choosing

- Product in the first 2 seconds, large: fits any sales, offer or
  launch piece. The default.
- Mark first, product by 40 per cent: fits a teaser, and only when the
  header says so.
- Client's photograph or model against a drawn product: photograph or
  lit model whenever it exists; drawn only when illustration is the
  brand's documented style.
- Hook as a question or claim against a pure product shot: a claim
  fits a person who knows the category; a product shot fits a visual
  category (food, fashion, property). Never a hook that needs sound
  to make sense in a muted feed.
- One hook per piece: split a piece with two hooks into two pieces.

Traps: a hook that starts with the logo; a hook inside the platform's
interface zone; a product shown at a size that fails the scale rule;
a hook that the first caption contradicts.
