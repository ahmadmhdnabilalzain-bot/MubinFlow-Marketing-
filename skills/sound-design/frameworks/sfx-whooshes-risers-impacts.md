# Whooshes, risers, impacts and stings

Verified: 2026-12-21

Read when a short ad, reel or title needs a transition sound, a build
into a reveal, a hit on a hero frame or a sting at the end. It
extends [effects vocabulary](effects-vocabulary.md) (families, the
seven engine cues) and [effects to picture](../playbooks/effects-to-picture.md)
(sync). Lines carry ids (`SFX1`) so a plan can name the lines it used. Numbers
assume 30 fps and are starting points. [judgment]

## What each sound is for

- SFX1. A whoosh says "the picture moved". Use it only where the
  picture really moves fast: a whip pan, a push-in, a wipe, an object
  crossing the frame. A hard cut with no motion gets a hit or
  nothing.
- SFX2. A riser says "something is about to be shown". It needs a
  reveal to land on: a price, a product, a logo, a before and after.
  A riser with no reveal teaches the viewer to ignore risers.
- SFX3. An impact says "this frame matters". One per piece is a
  statement; one per shot is noise. The hero frame is the product on
  its first clean view, or the line that carries the offer.
- SFX4. A sting is the sound of the end: 0.5 to 1.5 s, tonal, on the
  logo or the call to act. It is the brand's signature in a piece
  with no jingle; keep one sting per client and reuse it.
- SFX5. Silence is a cue. A 6 to 10 frame gap of near silence before
  an impact makes it larger than any level rise. Take the bed down,
  not out, to avoid a hole on a phone.

## Anatomy of a whoosh

- SFX6. Body: filtered noise, bright for a fast move, darker for a
  heavy one. Direction: rising pitch or brightness for a move toward
  the viewer or up; falling for away or down; a swell and fall for a
  pass-by across the frame.
- SFX7. Length equals the move, not the shot. A 6 frame whip gets a
  0.25 to 0.4 s whoosh; a 1 s push-in gets 0.8 to 1.0 s. The peak
  sits on the middle of the move, or on the join when the cut hides
  the move.
- SFX8. Pan with the picture: a move left to right pans the whoosh
  left to right. On a phone speaker pan is lost, so the shape (rise
  and fall) must carry the sense alone.
- SFX9. Add a short tonal layer (a soft pitched swish, 200 to 600 Hz)
  to a noise whoosh when the piece is meant for a phone. Pure noise
  vanishes in a small speaker; the tonal layer survives.
- SFX10. One whoosh per 3 s at most; more reads as a cartoon. Two
  whooshes close together should differ in pitch and length.

## Anatomy of a riser

- SFX11. Length is whole beats: 4 beats of the bed (a bar) is the
  usual riser, 8 beats a slow build. At 100 bpm a bar is 2.4 s, 72
  frames. The end of the riser is the downbeat of the reveal.
- SFX12. The rise needs two moves at once: pitch or brightness up and
  level up. A level rise alone sounds like a fade.
- SFX13. End a riser on the frame it ends, then give 2 to 4 frames of
  silence or an impact. A riser that tails into the reveal covers it.
- SFX14. Short pieces (6 to 10 s) take a 0.8 to 1.5 s riser. Never
  borrow a 4 s riser for an 8 s reel: it is half the piece.
- SFX15. Under speech a riser competes with the voice. Keep it above
  4 kHz and 8 to 10 dB under the voice, or place it in a gap.

## Anatomy of an impact

- SFX16. Three layers, as in the vocabulary file: a transient (the
  click or crack, 2 to 5 kHz), a body (80 to 200 Hz, 100 to 250 ms)
  and a tail (room, 0.4 to 1.2 s). Sub below 60 Hz only on a piece
  for headphones or a screen with a woofer; a phone drops it.
- SFX17. Start the transient 1 to 2 frames before the frame it marks
  so its peak lands on it (sync file). Never late.
- SFX18. Duck the bed 3 to 6 dB for 150 ms under an impact, so the
  hit does not add to a loud bar. Restore over 250 ms.
- SFX19. A reverse swell (a reversed tail) into an impact gives the
  "breath in" feel: 0.6 to 1.0 s, ending 1 frame before the hit.
- SFX20. A glitch or digital stutter fits a tech or app piece only
  when the picture glitches. A clinic, a family brand or heritage
  jewellery does not glitch. [judgment]

## Matching the sound to the brand

- SFX21. Premium (jewellery, villa, clinic): fewer, softer, longer.
  Air whooshes, glass or metal tails, a low warm hit. No stock
  "movie trailer" boom.
- SFX22. Retail and offers: short, bright, rhythmic; ticks on a
  counter, a pop on each price. Keep each under 0.3 s.
- SFX23. Food and café: close, dry and tactile; the sound is the
  product (pour, crack, sizzle). Transitions are a light swish at
  most. See the [spot kits](foley-and-spot-kits-uae.md).
- SFX24. App and software: interface clicks and a soft chime; keep
  every tick in one pitch family so the app sounds like one thing.
- SFX25. Health and care: no impacts, no risers on a medical claim or
  a result. A soft tonal swell on a greeting, otherwise bed and
  voice. [judgment]

## Choosing

- A motion join in a built reel: the engine's whoosh or hit, free and
  frame-exact. A physical event or a signature sting: a generated or
  licensed effect (prompts in
  [prompt patterns](sound-prompt-patterns-by-model.md)).
- A count of cues: at 15 s no more than 5 accents; at 30 s no more
  than 8; the first cut when the count falls is the third whoosh.
- When a cue is in doubt, mute it and give the cut to the listening tool: if the
  cut loses nothing, leave it out.

## Failure modes

- Every cut has a whoosh: remove all, then add back at the three
  moves that are real. Done when the piece has 3 or fewer.
- The riser ends before the reveal: the picture is late. Shorten the
  riser or move the reveal; never stretch the riser to hide a late
  shot.
- The impact is flat on a phone: it was all sub. Add the 2 to 5 kHz
  transient and a 120 to 200 Hz body.
- A tail runs into the next line of speech: trim the tail to the gap
  or fade it over 6 frames.
- Pitch clash: an impact in a key that fights the bed. Tune the hit
  to the bed's tonic, or use an unpitched hit.

Source: own synthesis of practice; frame arithmetic checked against the
beat grid file; the bar length rule is `60 / bpm x 4` seconds.
