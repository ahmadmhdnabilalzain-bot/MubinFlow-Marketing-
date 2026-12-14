# Camera specs, flicker and licences

Read to write the camera line of a plan, to set frame rate and
shutter under artificial light, and before a high-speed shot. Sources
[S34200] to [S34203] are in [sources](../sources.md), read 2026-12-14.
Judgement is marked [judgment].

## Rules first

1. A frame rate in a plan is a maximum for one recording format, one
   codec and one drive. Write all three beside it, never "120 fps".
2. A rented body's licences decide the ceiling: ask the hire house
   which are installed, and put the answer in the call sheet.
3. Expose in whole light-pulse periods (flicker, below). Test on the
   venue's light; the arithmetic only says where to look.
4. This pack read ARRI pages only. A body from another maker, and the
   ALEXA 35 Xtreme that replaced the ALEXA 35 [S34200], need their
   own maker page read before a figure is written. Not read today.

## ALEXA 35 (Super 35, 4608 x 3164) [S34200]

- Sensor 0.75 to 120 fps. Electronic shutter 5.0 to 356 degrees, or
  1 s to 1/8000 s. Operating -20 to +45 C at 95% humidity,
  non-condensing; storage -30 to +70 C. One range is published: no
  derating at high frame rates is stated on the page. Ask the hire
  house for the manual's figure and say the page is silent.
- Base body: ProRes up to 60 fps in 16:9 and 2:1 formats (4K 16:9,
  4K 2:1, 3.8K 16:9 UHD, 2K 16:9 S16). Licences, each installable
  for 7 days, 30 days, a year or for good: High Speed (maximum rates
  of every enabled format), ARRIRAW, Open Gate/Anamorphic, Look,
  Pre-record (up to 20 s buffer). Premium bundles all five.
- Open Gate (4.6K 3:2, 4608 x 3164), 4.6K 16:9, 3.3K 6:5, 3K 1:1 and
  2.7K 8:9 need the Open Gate/Anamorphic licence; ARRIRAW needs its
  own. A plan that names either states the licence as a hire line.

Maximum fps by format and codec, as printed (1 TB drive / 2 TB drive;
a figure with one number is the same on both) [S34200]:

| Format and codec | 1 TB | 2 TB |
|---|---|---|
| ARRIRAW 4.6K 3:2 Open Gate | 35 | 75 |
| ARRIRAW 4.6K 16:9 | 45 | 75 |
| ARRIRAW 4K 16:9 | 55 | 120 |
| ARRIRAW 4K 2:1 / 3.8K 16:9 | 65 | 120 |
| ARRIRAW 3.3K 6:5 / 3K 1:1 | 55 | 100 |
| ProRes 4.6K 3:2 Open Gate | 60 | 60 |
| ProRes 4.6K 16:9 | 75 | 75 |
| ProRes 4K 16:9 in a 4K container | 100 | 100 |
| ProRes 4K 16:9 in UHD, 2K, HD; 4K 2:1 | 120 | 120 |
| ProRes 3.8K 16:9 UHD, 2K S16 | 120 | 120 |
| ProRes 3.3K 6:5 | 75 | 75 |
| ProRes 3K 1:1 | 90 | 90 |

Trap: the drive, not the body, caps ARRIRAW. A 1 TB drive stops
ARRIRAW 4K 16:9 at 55 fps; a plan for 120 fps raw writes a 2 TB drive.
Trap: ProRes 4K 16:9 holds 100 fps in a 4K container and 120 fps in
UHD, 2K or HD containers; the page prints the same row per container.

## ALEXA Mini LF (large format, 4448 x 3096) [S34201]

- Sensor 0.75 to 90 fps. Shutter 5.0 to 356 degrees. Operating -20 to
  +45 C at 95% humidity max, non-condensing; storage -30 to +70 C.
  ARRIRAW or ProRes 4444 XQ, 4444, 422 HQ. No pre-record, no
  intervalometer. The page lists no licence for frame rate: the
  ceilings below are the body's.

| Format | Max fps |
|---|---|
| 4.5K LF 3:2 Open Gate | 40 |
| 4.5K LF 2.39:1 | 60 |
| 4.3K LF 16:9 | 48 |
| 3.8K LF 16:9, 2.8K LF 1:1, 3.4K S35 3:2 | 60 |
| 3.2K S35 16:9, 2.8K S35 4:3 | 75 |
| 2.8K S35 16:9 | 100 |

Slow motion on the LF costs sensor area: 100 fps is only in the
2.8K S35 crop. Open gate tops out at 40 fps, below the 48 fps of the
high-frame-rate looks in [format-and-look](format-and-look.md).
Shutter ceiling for both: 356 degrees, which at 24 fps is 1/24.3 s.

## Flicker: exposure in whole pulse periods

Light pulses at a rate P. A mains-driven or rectified source pulses
at twice the mains rate: 100 Hz on 50 Hz mains, as in
[format-and-look](format-and-look.md). A PWM-dimmed LED fixture or
wall pulses at the driver's rate, from hundreds of hertz to tens of
kilohertz, set by the maker, not by the plan [S34203].

- Exposure time E = (shutter angle / 360) / frame rate F.
- Flicker-free when E = n / P with n a whole number: every frame and
  every sensor row then catches the same energy [S34203].
- At 360 degrees that gives F = P / n: frame rate is the pulse rate
  divided by an integer. At 180 degrees it gives F = P / (2n)
  [S34202]. Check: P = 16,000 Hz, n = 20 gives F = 400 fps.
- Worked: P = 100 Hz, 24 fps, 172.8 degrees: E = 1/50 s = 2 periods,
  n = 2. At 180 degrees E = 1/48 s = 2.08 periods: beats.
- Worked: P = 400 Hz (a common pixel-tape rate, WS2812B about 400 Hz
  [S34203]), E = 1/50 s = 8 periods: safe. E = 1/2000 s is a quarter
  of one period: bands badly.
- ETC's own list of working rates for 16,000 Hz at 180 degrees
  includes 1250 fps [S34202]. By the formula 1250 fps gives
  E = 400 microseconds = 6.4 periods, not whole: leave it out and use
  400, 500, 667, 800, 1000, 1333, 1600, 2000, 4000.
- Longer exposure is more forgiving: a fraction of a period matters
  less over 8 periods than over 1 [S34203].
- Control light with ND or aperture, never by shortening the shutter
  [S34203]. Slow motion with short shutters is the harshest test; a
  multi-kilohertz fixture is the safe specification [S34203].
- Rule of thumb: from 2 kHz up, normal rates (24 to 60 fps) rarely
  band; under about 1 kHz banding can show, worse when dimmed
  [S34203]. [judgment] where it meets a specific fixture.
- When the fixture's rate is unknown, scrub the shutter in fine steps
  until the banding stops [S34203]; both bodies set the shutter from
  5.0 to 356 degrees [S34200][S34201].

## Light quality: TLCI

A light that flickers can still render colour badly. Judge a fixture's
colour for camera by TLCI, not CRI: method in
the `colourist` pack, `library/h3/chroma-and-illuminants.md`,
section "CRI and TLCI".
A fixture sheet with no TLCI means a chart frame at the venue.

## Checks

1. Every camera line names format, codec, drive and fps. Done when no
   row says a bare number of fps.
2. Every row above the base body's fps names the licence. Done when a
   hire line exists for each.
3. Every artificial-light shot lists P (or "unknown, test") and E.
   Done when n is a whole number or a test is booked.
