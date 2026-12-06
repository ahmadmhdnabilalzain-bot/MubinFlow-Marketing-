# Title sheet: Rimal Roastery, rim_c0601_vid_9x16_enar_v1

Canvas 1080 x 1920, 30 fps. Safe zone (vertical-ad margins from
platform-specs: 14 per cent top, 35 bottom, 6 sides): x 65 to 1015,
y 269 to 1248. Numerals Western. Default fonts: Latin IBM Plex Sans,
Arabic IBM Plex Sans Arabic (SIL OFL 1.1). Arabic is set 10 per cent
above its Latin partner on the headlines (the low end of the pack's
10 to 15; the guidelines' 6 per cent is not used: see 11-gaps). Every Arabic
line is `rtl`,
right-aligned; every Latin line `ltr`, left-aligned; Arabic block
above Latin block, both in one box of 936 px (x 72 to 1008). Entrance
for all cards: Arabic x +40 to 0 px, English x -40 to 0 px, 9 frames,
cubic-bezier(0, 0, 0.2, 1); opacity 0 to 1, 6 frames, linear. No exit
(the cut is the exit). Frame lengths are at 30 fps.

## T01 hook (headline), shot 1
- in 00:00:00:00, out 00:00:01:29 (2.0 s). Present at frame 0, fully
  opaque, no entrance (first frame is the thumbnail).
- box x72 y930 w936 h285, padding 0.
- l1 "محمّصة يوم الإثنين" ar rtl align right, Plex Arabic 700,
  110 px, line height 1.5 (165 px).
- l2 "Roasted Monday." en ltr align left, Plex Sans 700, 100 px,
  lh 1.2 (120 px).
- colour #1B1613 on #F5EEE3 (15.56:1). Height 165 + 10 gap + 120 =
  295. Safe zone: inside (x 72-1008, y 930-1225); measured box in 09.

## S01 stamp (logo kind), shots 2 and 6
- Shot 2: in 00:00:03:15 (f105), out 00:00:04:29. Shot 6: in
  00:00:12:00 (f360), out 00:00:14:29.
- Disc 380 px, #C8682F; ring text "ROAST DATE" repeated, Plex Sans
  700 30 px on a circle of radius 160, #1B1613; centre: l1 "الإثنين"
  ar rtl, Plex Arabic 700 54 px; l2 "MON" en ltr, Plex Sans 700 96 px;
  l3 "07.12" en ltr, Plex Sans 700 52 px; #1B1613 on #C8682F (4.68:1).
- Centre lines are centred (a seal, not a block); the ring text is
  Latin only: Arabic on a curve breaks the joins (arabic-titles.md,
  rule 5), so the Arabic sits in the straight centre line.
- Motion in: scale 1.18 to 1.00, 6 frames, ease-out; opacity 0 to 1,
  6 frames, linear. Shot 2 centre (540, 600). Shot 6 scaled to 0.58,
  centre (540, 380), ring text turning 0.5 degree a frame.
- The date is data: `roastDay` MON, `roastDate` 07.12 (2026-12-07).

## T03 claim (headline), shot 4
- in 00:00:06:21 (f201), out 00:00:08:29 (f269). Held 2.2 s.
- box x72 y880 w936 h250.
- l1 "عند بابك يوم الثلاثاء" ar rtl right, Plex Arabic 700, 84 px,
  lh 1.5.
- l2 "At your door Tuesday." en ltr left, Plex Sans 700, 76 px, lh 1.2.
- colour #F5EEE3 on #1B1613: the card sits on the dark ground below
  the horizon line (y 800), not on the sky (15.56:1).

## T03b terms (supporting line), shot 4
- in f207, out f269 (2.07 s).
- box x72 y1110 w936 h130.
- l1 "دبي: الطلبات قبل 10 مساءً يوم الأحد" ar rtl right, Plex Arabic
  400, 48 px, lh 1.6.
- l2 "Dubai: orders by Sunday, 10 pm" en ltr left, Plex Sans 400,
  44 px, lh 1.35.
- colour #F5EEE3. At the 44 px body floor.

## T04 proof (headline), shot 5
- in 00:00:09:09 (f279), out 00:00:11:29 (f359, the cut).
- box x72 y1050 w936 h200.
- l1 "تاريخ التحميص على كل كيس" ar rtl right, Plex Arabic 700, 70 px,
  lh 1.5 (105 px).
- l2 "Roast date on every bag." en ltr left, Plex Sans 700, 64 px,
  lh 1.25 (80 px).
- colour #1B1613 on #C8682F (4.68:1). Height 105 + 80 + 15 gap = 200.

## T05 offer and call to action (headline), shot 6
- in f378, out f449.
- box x72 y760 w936 h210.
- l1 "اطلبوا قبل 10 مساءً الأحد" ar rtl right, Plex Arabic 700,
  80 px, lh 1.5. l2 "Order by Sunday, 10 pm." en ltr left,
  Plex Sans 700, 72 px, lh 1.2.
- colour #1B1613 on #F5EEE3.
- URL pill: in f390; box x220 y1010 w640 h90; fill #C8682F; text
  "rimalroastery.example" en ltr centred, Plex Sans 700, 44 px,
  #1B1613 (4.68:1). The URL is one Latin line inside a pill.

## T06 promise line (supporting), shot 6
- in f402, out f449.
- box x72 y1120 w936 h125.
- l1 "محمّصة هذا الأسبوع. عند بابك خلال خمسة أيام." ar rtl right,
  Plex Arabic 400, 44 px, lh 1.6.
- l2 "Roasted this week. At your door in five days." en ltr left,
  Plex Sans 400, 40 px, lh 1.35.
- colour #1B1613 on #F5EEE3. English is the guidelines' line
  unchanged.

## Lockup (logo kind), shot 6
- Compact mark stamp S01 above (scale 0.58, centre (540, 380));
  Arabic logotype "رمال" ar, Plex Arabic 700 120 px; Latin "RIMAL ROASTERY" Plex
  Sans 700 52 px,
  tracking +0.06 em on the Latin only; both centred on x 540. These
  are stand-ins drawn in code; no logo files were supplied.
- in f366, entrance as the cards but centred (opacity and y +30 to 0).

## Compact mark bug, shots 1 to 5
- Ring 84 px at x72 y285 (inside the safe zone), "R" Plex Sans 700
  46 px, ring stroke 5 px, colour #1B1613 on cream or black grounds
  (#F5EEE3 on shots 2 and 4, black ring on orange in shot 5). Static
  from frame 0 (brand cue inside five seconds).

## Checks on this sheet
- Lines on screen at once: T01 3; T03 plus T03b 4; T04 2; end card
  T05 2 plus T06 2 plus the pill and lockup: 4 text lines and two
  graphics (limit of 4 lines per screen, arabic-titles.md).
- Simultaneous animations: at most 2 (09, item 4).
