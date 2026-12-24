# Plates and elements by model

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when writing the picture request or film clip prompt for a
background plate, backdrop, looping steam or texture clip, transparent
element or logo reveal clip, made by Muse Video 2.0, Happy Wan or Nano
Banana 3, with a locked camera and an empty clean zone left for a
headline, counter or lower third. The models make the ground; the
studio lays every word, number and mark on it
([MG-P1 in craft-lines.md](craft-lines.md)). Prompts here are written
as the specs that the product's prompt builder takes
(`packages/media-gen`), so the builder checks the words, the camera
vocabulary and the ending.

Verified: 2026-12-23 against the three prompt dialects in the product.
Muse Video 2.0 and Happy Wan are written in the shared film form. Happy
Wan's maker guide was read 2026-12-23 (`docs/benchmarks/makers/
video-happy-wan.md`); Meta's was read 2026-12-24 (`video-muse.md`).
The patterns below are starting points to test, not promises.
Nano Banana 3 follows its maker's page, read 2026-12-11.

Fits: briefing the model that makes the ground for a motion piece.

Not for: people, products and performance shots (see
media-generation and video-editing `performance-*.md`), or anything
with words in the frame.

## What each model is asked for

- **Plate under type**: Muse Video 2.0: yes, locked-off; Happy Wan: yes,
  locked-off; Nano Banana 3: best: still plate.
- **Looping backdrop**: Muse Video 2.0: yes, `loop-seam`; Happy Wan: yes,
  `loop-seam`; Nano Banana 3: no (still).
- **Reveal element**: Muse Video 2.0: yes, `reveal`; Happy Wan: liquid or
  dust: short; Nano Banana 3: still element.
- **Alpha element**: Muse Video 2.0: no; Happy Wan: no; Nano Banana 3: yes,
  PNG only.
- **Device or screen**: Muse Video 2.0: no words on it; Happy Wan: no words on
  it; Nano Banana 3: no words on it.
- **Words, numbers, marks**: Muse Video 2.0: never; Happy Wan: never; nano
  banana 3: never.

A still plate from the picture model plus a slow camera move in the
studio (`push`, `parallax`) is cheaper and steadier than a film plate
for most type moments. Ask a film model only when the ground itself
must move: steam, light, cloth, water, a city at dusk.

## Nano Banana 3: still plates and elements

The model reads full sentences about what the picture is for, one clear
subject, a named camera framing and a positive description of the
empty parts ("an empty cream wall"), never a list of nots. Words are
never asked for; the builder refuses a spec that carries `words`.

**Pattern A: plate with a clean zone for a headline**

```
kind: background   aspect: 9:16
use: a vertical advertisement plate for a Dubai skin clinic
subject: a calm treatment room, a pale oak shelf with one white towel
scene: soft morning light, warm neutral tones, shallow depth
framing: wide, eye level, camera still
clean: where "the upper third of the frame",
       colour "warm cream"
```

Reads as: *Create a vertical advertisement plate for a Dubai skin
clinic: a calm treatment room ... The upper third of the frame is plain
warm cream and empty.* The headline goes in that third.

Name the zone by position ("the upper third", "the bottom band"), never
by what will sit there: a request that says "lower third", "title" or
"caption" is refused by the builder as asking for words in the picture.

**Pattern B: alpha element to animate**

```
kind: product   background: transparent   aspect: 1:1
use: an isolated element to lay over footage
subject: a single brass key with a short leather tag
```

PNG with a real alpha channel, Nano Banana 3 only. Say only "isolated
on a transparent background"; "white background" leaves a fringe. The
studio then moves it (`picture`, `overlay`, `track-pin`).

**Pattern C: brand-colour ground**

```
kind: background   aspect: 9:16
use: a quiet ground for a price card
subject: a smooth plaster wall in deep teal, fine grain
details: even light, no gradient banding, no objects
```

Use a hex from the brand sheet in the studio, not in the prompt; the
model's colour is a neighbour of it, so grade or tint to the sheet
afterwards.

## Muse Video 2.0: plates that move

Duration is 4 to 30 whole seconds, set as a field, with aspect ratio;
sound is native and has no field, so say in the spec when the plate is
silent and lay the bed in the edit. Write one shot, one move, a named
ending.

**Pattern D: looping ambient backdrop (8 s)**

Patterns D to F each start from a made and checked first picture.

```
family: muse   mode: image   aspect: 9:16   seconds: 8
ending: loop-seam   sound: off
shot: size wide, move locked-off,
  subject "a bowl of Arabic coffee beans on a marble counter",
  action "steam rises slowly from a small cup beside it",
  light "window light",
  endState "steam thins to the same shape it began with"
```

Camera locked-off so the ground does not travel under the type. The
loop is checked on the seam by the studio's `loop` check, not trusted.

**Pattern E: reveal plate for a logo (4 s)**

```
family: muse   mode: image   aspect: 16:9   seconds: 4
ending: reveal   sound: off
shot: size medium, move push-in, speed slow,
  subject "a dark stone slab",
  action "a band of warm light sweeps left to right across it",
  endState "the slab is evenly lit and empty in its centre"
```

The last 6 frames are empty in the centre, where the studio lands the
mark ([MG-P4](craft-lines.md)).

## Happy Wan: plates that move, with one fault to respect

Duration is 2 to 45 s, aspect ratio as a field, `audio` on only when
sound is set. Reported from our tests, not on the maker's pages: liquid
and dust particles flicker, and faces drift in close-ups after a cut.
The builder flags both.

**Pattern F: texture or cloth plate (6 s)**

```
family: happy-wan   mode: image   aspect: 9:16   seconds: 6
ending: hero-hold   sound: off
shot: size close-up, move locked-off,
  subject "folds of ivory silk",
  action "a slow ripple passes through the cloth from left to right",
  endState "the silk lies still and smooth"
```

Cloth and light are safe. For smoke, spray, sparks or dust ask for
"a few" of them and keep the shot to 5 s or less. Code does not draw
particles or liquid: they come from the model or from footage.

## Chaining and reference

- Start a film plate from the still plate when the type position
  matters: mode `image`, role `first-frame`, so the clean zone is where
  it was drawn.
- Keep one style sentence across the pieces of a campaign ("matte
  plaster, warm daylight, fine grain") so plates match.
- A picture reference can carry the brand's look (`style` role); it
  never carries a logo to be reproduced, because the model will warp
  it ([MG-P1](craft-lines.md)).

## UAE examples

- **Clinic**: Pattern A, cream clean zone, `lower-third` for the
  consultant, a 9-frame dissolve at the chapter break; no sparkle.
- **Real estate**: a film plate of the skyline at blue hour (Pattern
  E with `push-in`), figures by `counter`, the price held still.
- **Café**: Pattern D steam loop under a `headline`; Arabic and English
  lines as one `bilingual-pair`.
- **Retail**: Pattern C teal ground, `recipe-offer-badge` for a
  Ramadan offer, the dates held for their reading time.
- **App**: no model draws the screen; a captured screen in a device
  frame ([MG-U2](craft-lines.md)), a `pinned-label` on the one control.

## Checks on a plate before it goes in

1. No letters, numbers or logos anywhere, including on signs and
   packaging (look at every 10th frame).
2. The clean zone is empty and calm in every frame, not just the first.
3. Camera movement under type is locked-off or 5 per cent of the frame
   over the whole shot.
4. The last frame is usable as a poster.
5. Loop plates: the first and last frame differ by 2 per cent or less.
