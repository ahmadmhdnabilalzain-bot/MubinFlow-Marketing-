# The method worked through, and a checklist

Read after [method.md](method.md) when you want to see the five layers
carried through a piece, or to check a spec before a render. The three
pieces are invented for teaching; no client, figure or brand is real,
and no generation is called. Numbers use 30 fps, a 1080 x 1920 frame,
and the pack's own recipes ([kinetic-type.md](kinetic-type.md),
[type-led-pieces.md](type-led-pieces.md),
[easing-and-springs.md](easing-and-springs.md)).

## Piece 1: a silent type hook, 6 seconds, Latin

**Intent.** After 6 s the viewer knows the offer ("free delivery over a
set order") and the deadline, and has read both.

**Beats.** Three: hook (0 to 60 frames), offer (60 to 126), deadline and
call (126 to 180). One lead each.

**Words.** Hook: "Free delivery." (14 characters). Cut from the first
draft "Enjoy free delivery on all orders this week", which has eight
words and no lead.

**Unit.** Line for the hook; word for the deadline.

**Spec rows (hook).**
- Frame 6 in: hook rises, y +24 to 0 px, 9 frames, standard
  decelerate. Rest frame about 14.
- Hold from 14: reading time of two words from the video-editing
  formula, taken from `motion-and-titles.md`.
- Exit with the beat at frame 54, 6 frames, together.

**Why these.** The hook enters at 6, not 0, so the first frame is a
designed frame (a background, the brand colour) and not a ramp from
nothing; the samples' blank first frames show the cost
([method-routes-and-faults.md](method-routes-and-faults.md)). Rise, not
character stagger: fourteen characters at one frame each is 14 frames,
longer than the unit rule allows.

**Check.** Rest frame measured from the render; reading hold measured
from rest; contrast sampled at frames 14, 30, 54.

## Piece 2: a bilingual voiced line, 12 seconds, Arabic leads

**Intent.** After 12 s a viewer in the UAE who reads Arabic knows what
the service is and where to book, and an English reader gets the same.

**Beats.** Four, cut to the voice. The voice is Arabic, so Arabic leads.

**Spec decisions.**
- Direction rtl for the Arabic rows, ltr for the English, per line.
- Arabic enters first, from the right, 40 px, standard curve; English
  follows 6 frames later ([type-led-pieces.md](type-led-pieces.md)).
- Unit: Arabic by line or word, English by word. Two unit columns.
- Arabic display line height from the brand's guidelines, checked with
  an overlay; the size ratio is measured with the loaded fonts and
  handed to the creative director, not copied.
- The booking address and phone are set in code from the client's file,
  in the client's digit family, tested in both orders.

**Why.** Reading time is per language. If the Arabic line needs more
frames than the beat allows, the card is cut or becomes two files;
the hold is never shortened.

**Check.** The machine Arabic check and the reader panel confirm every Arabic
row and reads
the piece against the voice. A machine confirms presence, position,
size floor and contrast, nothing more.

## Piece 3: a product beat with generated picture, 8 seconds

**Intent.** The viewer sees the product as it is and reads one claim.

**Route per element.**
- Product: the client's photo, with a slow push (a camera move over a
  supplied still), not generated.
- Background: generated or drawn; a plain ground with a clear area.
- Claim: code, from the client's text.
- Logo: client file, last.

**Beats.** Two: the product holds 0 to 3 s with a 2-second push; the
claim rises at 3 s on the beat of the track.

**What is not asked of a model:** the product, the words, the mark.

**Why.** The weak clips in the samples slid flat overlays over a still
and read as dead ([sample-patterns.md](sample-patterns.md)). The push
and the rise each have a cause (reveal, then say) and a landing.

**Check.** Product pixels equal the client's file at the start of the
push; claim spelled as in the file; contrast at three frames; one
source of blur.

## Checklist before a render

Layers, in order. A "no" sends you back to that layer, not forward.

**Intent**
- [ ] One sentence says what the viewer knows or does after, and in
      which language and direction.

**Beats**
- [ ] One lead per beat; the frame is ranked (lead, support, ground).
- [ ] Beat timing comes from speech, music or reading time, with the
      source named.

**Spec**
- [ ] Every event has frame in, frame out, property, from, to, curve.
- [ ] Rest frame and reading hold written for each type line.
- [ ] Displacement per frame checked on every move.
- [ ] First frame designed; every join overlapped or cut.
- [ ] Loops are a whole number of repeats; first equals last.

**Grammar**
- [ ] One curve family, one duration scale, one direction rule.
- [ ] One source of blur per element.
- [ ] Unit of type fits the script (word or line for joined scripts).

**Dialect**
- [ ] Direction set per line; mirrored values in the spec.
- [ ] Digit family and currency order from the client's material.
- [ ] Unsafe zones of the destination respected.
- [ ] Words, marks and numbers set in code from the client's files.

**Review**
- [ ] Each finding names its input (frame, score, series).
- [ ] What only a person can confirm is marked `automated check`.
- [ ] No smoothness or Arabic correctness asserted from stills.

## What to hand back

A finished piece comes back with: the sheet (intent, beats, spec rows),
the routes chosen with a reason each, the measures taken and their
inputs, the fault list traced to layers, and the list of what a person
still has to confirm. No claim that a standard is met.
