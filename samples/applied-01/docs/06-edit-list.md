# Edit decision list: rim_c0601_vid_9x16_enar_v1

Project Rimal Roastery reel. Frame rate 30 fps, non-drop, progressive.
Timeline 1080 x 1920. Sources: none: every picture is drawn by the
scene code in `src/scenes/` (React, rendered by Remotion). "Source"
below is the scene component and its local frame; `handle` is
"none: generated" because a drawing has no unused media.

Why 30 fps: the app minimum for Reels is 30
(`skills/platform-specs/organic/instagram.md`), TikTok and Shorts accept
it, and the vertical-short row of `delivery-ceilings.md` keeps the
recorded rate (30 if the source is 30 or lower). A drawn piece has no
recorded rate, so the lowest rate every destination accepts is chosen:
no conversion, no judder. 120 bpm music makes a beat 15 frames and a
bar 60 frames, so every cut is on a whole frame and on a beat.

Check by frames: events 001 to 006 are 60, 90, 45, 75, 90, 90 frames,
total 450 = 00:00:15:00; V1 has no gap or overlap; all speed 100.

```
001 V1 S1-hook   src 00:00:00:00-00:00:02:00 handle none
    rec 00:00:00:00-00:00:02:00  speed 100  crop full 1080 x 1920
    cut  audio A1 music from frame 0  text T01  note hook, bean roasts
002 V1 S2-roast  src 00:00:02:00-00:00:05:00 handle none
    rec 00:00:02:00-00:00:05:00  speed 100  crop full
    cut  audio A3 crack pair 00:00:03:15 and 00:00:03:19  text S01
    note roast, stamp lands on beat 7 (3.5 s)
003 V1 S3-pack   src 00:00:00:00-00:00:01:15 handle none
    rec 00:00:05:00-00:00:06:15  speed 100  crop full
    cut  audio A1  note bag in box, lid, tape, launch; ends on the
    sealed box at scale 0.6, centre (540, 420)
004 V1 S4-night  src 00:00:00:00-00:00:02:15 handle none
    rec 00:00:06:15-00:00:09:00  speed 100  crop full
    cut  audio A1  text T03 (in 00:00:06:21), T03b (in 00:00:07:03)
    note overnight; the box starts where 003 ended (match)
005 V1 S5-door   src 00:00:00:00-00:00:03:00 handle none
    rec 00:00:09:00-00:00:12:00  speed 100  crop full
    cut  audio A3 thud 00:00:09:16, knocks 00:00:10:00 and 00:00:10:10
    text T04 (in 00:00:09:09)  note proof, delivery
006 V1 S6-end    src 00:00:00:00-00:00:03:00 handle none
    rec 00:00:12:00-00:00:15:00  speed 100  crop full
    cut  audio A3 slam 00:00:12:00, A1 button 00:00:14:00
    text S01, lockup, T05 (00:00:12:18), URL (00:00:13:00),
    T06 (00:00:13:12)  note end card, call to action
```

Audio events (A1 music, A3 effects; no A2: there is no voice):
```
A1 music   rec 00:00:00:00-00:00:15:00  stem music.wav, 120 bpm,
    8 bars of 60 frames; bar 7 starts at the end card (12.0 s);
    button chord at 00:00:14:00, rings to the end.
    hat ticks on the cuts at 00:00:02:00, 05:00, 06:15, 09:00.
A3 effects crack  00:00:03:15 (3.500 s) and 00:00:03:19 (3.650 s)
    thud   00:00:09:16 (9.533 s)   knock 00:00:10:00 (10.000 s),
    00:00:10:10 (10.333 s)   slam  00:00:12:00 (12.000 s)
```

Frame arithmetic for the spot effects: 3.500 x 30 = 105; 3.650 x 30 =
109.5, so the second note falls half a frame after frame 109, inside
one frame; 9.533 x 30 = 286; 10.000 x 30 = 300; 10.333 x 30 = 310;
12.000 x 30 = 360. Each cue is on the frame that shows its cause: the
stamp lands at f105, the box lands at f286, the knock rings start at
f300 and f310, the end-card stamp lands at f360.

Transitions: five hard cuts (no dissolve). The pack allows up to two
transition types; one is used (rhythm-by-format.md: 15 second adverts
use cuts of at most 4 frames).

Pace table (rhythm-by-format.md, 15 second advert):
- Shots: 6 (target 5 to 8). Average shot length 2.5 s (2 to 3).
- Longest shot 3.0 s; shortest 1.5 s; spread -40 per cent to +20 per
  cent around the average (target 30 per cent or more: met).
- Changes per 10 seconds: cuts 5, new titles 6, graphics events about
  20 (bean, stamp, lid, tape, box move, knock, ...): the longest
  stretch with nothing new is the last 1.3 s of the end card, which
  is the planned hold for the call to action (1 to 1.5 s asked).
- Spoken words 0 (budget 35 to 40): the piece is silent by design.
