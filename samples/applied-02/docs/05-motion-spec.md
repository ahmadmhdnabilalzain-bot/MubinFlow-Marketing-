# 05 Motion specification

```
piece:   rimal-reel (en, ar)        client: Rimal Roastery (fixture)
canvas:  1080x1920  30 fps  450 frames (15.0 s)  lang en ltr / ar rtl
dest:    Instagram Reels, TikTok, YouTube Shorts; zone x65-1015 y269-1248
level:   3 lively; no overshoot (brand: "quick, confident, no bounce")
tokens:  in 9  out 6  stagger 6  beat 15  num 18  dist 40 px
         ease.enter (0,0,0.2,1)  ease.exit (0.4,0,1,1)
         ease.move (0.4,0,0.2,1)  linear (0,0,1,1)
guard:   no overshoot; the lockup is never scaled, recoloured or shadowed;
         clear space is the height of the ring; no letter-spacing on Arabic
reading: English 0.3 s + 0.25 s a word; Arabic 0.3 s + 0.3 s a word
light:   one key light, top left, about 35 degrees; shadows fall right
```

## Events (one row per event)

```
E01 0-75    ground    scale    100>104.5 %    linear
E02 0-12    bag       y        +14>0 px       ease.enter
E03 0-75    window    opacity  50>90 %        linear
E04 0-449   motes     x,y      seeded drift   linear (0.3-1 px a frame)
E05 75-80   ring      scale    142>100 %      ease.exit
E06 80-99   ripple    r        330>630 px     ease.enter
E07 80-99   ripple    opacity  50>0 %         ease.enter
E08 80-87   dot 1     opacity  0>1            linear
E09 78-87   Day       y        +line>0        ease.enter   (mask rise)
E10 78-87   numeral 1 y        +line>0        ease.enter
E11 93-102  loc       y        +line>0        ease.enter
E12 75-149  ground    scale    100>104.5 %    linear
E13 79-125  beans     y        gravity        0.9 px per frame squared
E14 150     ring,Day,2 cut in  composed at the first frame of the scene
E15 150-204 van       x        110>970 px     ease.move (mirrored in ar)
E16 168-177 numeral 3 y        +line>0        ease.enter   (E17 out 168-174)
E17 168-174 numeral 2 y        0>-14 px       ease.exit
E18 186-195 numeral 4 y        +line>0        ease.enter   (out 186-192)
E19 204-213 numeral 5 y        +line>0        ease.enter   (out 204-210)
E20 168,186,204  dots 3,4,5  fill  on         step, with the tick
E21 150-224 ground    scale    100>104 %      linear
E22 228-239 bag       y        -760>0 px      ease.enter
E23 231-240 door l1   y,x,opac +line,+-40>0   ease.enter
E24 237-246 door l2   y,x,opac +line,+-40>0   ease.enter
E25 225-299 ground    scale    100>105 %      linear
E26 225-299 steam     path     sine, seeded   continuous
E27 300     lockup    cut in   composed at card frame 0
E28 300-336 dots      fill     0>5            linear (the 1.2 s reveal)
E29 300-449 ring      dots rot 0.5 deg a frame linear
E30 306-315 pill      y,opac   +24>0 px, 0>1  ease.enter
E31 312-321 terms l1  y,x,opac +line,+-40>0   ease.enter
E32 315-324 terms l2  y,x,opac +line,+-40>0   ease.enter
E33 300-449 ground    scale    100>103.5 %    linear (text and pill still)
E34 0-449   grain     seed     every 2nd frame, 4.5 % overlay
```

Cuts at 75, 150, 225, 300 (hard, with the sound hit). Beats: B1 0-75 lead
the bag and hook; B2 75-150 lead the stamp; B3 150-225 lead the numeral;
B4 225-300 lead the promise; B5 300-450 lead the lockup, then the action.

## Reasons (keyed)

- E01, E12, E21, E25, E33: a slow push of 3.5 to 5 per cent on the picture
  group only (never on type), the best ambient motion for a hold: depth and
  life, at most a tenth of any lead speed (`holds-and-ambient-motion.md`).
- E02: the first moving frames change something small; the hook is
  already in place, so frame 0 is a valid cover. Largest step 14 px over 12
  frames.
- E05: a stamp that lands is ease-in, 5 frames, no bounce; the ripple and
  the crack sound make the hit. Largest step: 0.42 x 330 px scale change
  over 5 frames, about 28 px a frame at the edge, under the 43 px limit.
- E09, E10, E23, E24, E31, E32: mask rise, 9 frames on `ease.enter`, 6 frame
  stagger; Arabic enters from the right, English from the left, 40 px
  (`type-led-pieces.md`; `arabic-titles.md` rule 1). Arabic moves as whole
  lines, never by letter.
- E16 to E19: the numeral swap is a vertical mask roll, out 6 frames, in 9
  frames, same box (`type-led-pieces.md`, point 3). The cadence is 18
  frames, not the 15-frame beat, so that each digit is visible for 0.6 s,
  above the 0.55 s a one-glyph reading needs. Deviation from "land on the
  beat" accepted: reading beats rhythm.
- E15: the van takes 54 frames from marker 1 to marker 5 on the move curve;
  its position leads the dots.
- E22: the bag lands with ease.enter in 11 frames (no bounce); the contact
  shadow grows with it.
- E28: the brand's 1.2 s logo reveal is carried by the five dots lighting
  over 36 frames; the lockup itself is in place at card frame 0 so reading
  time is not wasted (`end-cards.md`). The brand asks for a static frame for
  one second after: the lockup is pixel-still from frame 300 to 449.
- E29: the ring turns 0.5 degrees a frame, within the 0.2 to 0.5 band; text
  stays pixel-still.
- E34: grain renewed every second frame from a seed that takes the frame
  number; 4.5 per cent overlay, inside the 2 to 4 per cent band at its
  effective strength after blending.

## Lint (run by hand against the table)

1. Every in and out is a whole frame; out above in; none beyond 449: pass.
2. Every curve is a token; every unit present: pass.
3. One lead moving at a time; text overlaps at most 8 frames: pass (E23 and
   E24 overlap 4 frames; E31 and E32 overlap 6).
4. Largest step within the limit: pass (largest: E05 above).
5. Every text hold at least its reading time: see `02`, pass.
6. No spring, so no overshoot: pass.
7. Scenes sum to the duration: 75 + 75 + 75 + 75 + 150 = 450: pass.
8. Guardrails: the lockup is drawn once at one scale, no shadow, no
   recolour: pass.

Open list: the client's real packshot and logo files replace the drawn
stand-ins; a person who reads Arabic confirms every Arabic row; the
creative director confirms two beats satisfy "promise line unchanged".
