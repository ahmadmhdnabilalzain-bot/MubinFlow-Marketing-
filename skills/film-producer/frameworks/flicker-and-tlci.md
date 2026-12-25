# Flicker and light quality (TLCI)

Read to set frame rate and shutter under artificial light, to specify
an LED fixture or wall, and to judge a fixture's colour for camera.
Camera ceilings are in [camera specs](camera-specs-and-flicker.md).
Sources [S34202], [S34203], [S38805] are in [sources](../sources.md),
read 2026-12-14. Judgement is marked [judgment].

## Rules first

1. Two separate faults, two separate cures:
   - **Pumping** (brightness changes from frame to frame): gone when
     the frame rate F = P / n, P the light's pulse rate in Hz and n a
     whole number. Every frame then starts at the same phase of the
     light, so every frame gets the same energy, at any shutter angle.
   - **Banding** (bright and dark bars across one frame, from the
     sensor reading rows one after another): gone when the exposure
     time E = m / P, m a whole number: each row then catches whole
     pulse periods [S34203]. F = P / n does not cure it [judgment: the
     arithmetic; the bars then sit still instead of rolling].
2. A pulse rate P is 2 x mains for a mains-driven source: 100 Hz on
   50 Hz mains [format-and-look](format-and-look.md). A PWM-dimmed LED
   pulses at the driver's rate, hundreds of hertz to tens of kilohertz,
   set by the maker, not by the plan [S34203].
3. Control light with ND or aperture, never by shortening the shutter
   [S34203]. Test on the venue's light; the arithmetic says where to
   look.
4. A fixture sheet with no pulse rate is "P unknown, test booked".

## The method

Exposure time E = (shutter angle / 360) / F.

1. List every source in frame: mains lamp (P = 100 Hz), each PWM LED or
   wall (P from its sheet), daylight (none).
2. For each P, list the frame rates F = P / n: the pumping-safe rates.
3. Pick F from the brief's look; if F is on no list, say it beats and
   test.
4. For each P, find the angle where E = m / P: angle = 360 x F x m / P.
   Keep angles from 5.0 to 356 degrees (both bodies set the shutter
   there [S38800] [S34201]).
5. Where m is not whole, bound the ripple: d / (P x E), d the distance
   of P x E from the nearest whole number (0 to 0.5) [judgment: first-
   order bound, waveform ignored]. Under about 3% is rarely seen.
6. Write the row: source, P, F, n, angle, E in periods, ripple.

## Worked case 1: 25 fps under 50 Hz mains lighting

P = 100 Hz. F = 100 / 4: n = 4, so 25 fps is pumping-safe at any angle.
Whole-period angles: 360 x 25 x m / 100 = 90 m: 90, 180, 270, 360
degrees. At 180 degrees E = 1/50 s = 2 periods: no banding. A UAE
broadcast job at 25 fps and 180 degrees needs no change on a 50 Hz
grid. Check: 24 fps gives 100 / 24 = 4.17, not whole: it beats.

## Worked case 2: 100 fps slow motion under 50 Hz mains lighting

P = 100 Hz. F = 100 / 1: n = 1, so 100 fps is pumping-safe. Whole-period
angle: 360 x 100 x m / 100 = 360 m: only 360 degrees (m = 1). The body
stops at 356: P x E = 0.989, d = 0.011, ripple at most 0.011 / 0.989
= 1.1%: faint, test it [judgment]. At 180 degrees P x E = 0.5, d = 0.5,
ripple up to 100%: frames match each other but each has a bright and a
dark bar. Do not plan 180 degrees at 100 fps under mains light. Rates 120 and
200 fps fail the n test (100/120, 100/200 are not whole): use 100 or 50.

## Worked case 3: a PWM LED wall

Sheet says P = 2,000 Hz. 2000 / 25 = 80: 25 fps is pumping-safe, any
angle. 24 fps: 2000 / 24 = 83.3, not whole, so frames differ a little.
At 24 fps and 172.8 degrees E = 1/50 s = 40 periods: no banding, and
the ripple is zero. At 180 degrees E = 1/48 s = 41.67 periods, d = 0.33,
ripple at most 0.33 / 41.67 = 0.8%: acceptable [judgment]. Slow motion is
the harsh case: 400 fps at 360 degrees needs E = 1/400 s = 5 periods
of 2,000 Hz: whole. At 180 degrees E = 2.5 periods, d = 0.5, ripple
up to 0.5 / 2.5 = 20%: bands. Light the wall with P high or keep to 360 degrees.
Check: P = 16,000 Hz, n = 40 gives F = 400 fps.

## Worked case 4: mixed sources (mains lamp and PWM wall)

Mains lamp P1 = 100 Hz, wall P2 = 3,840 Hz (a sheet value, example).
1. Pumping-safe F for both: F must divide each. Common divisors of 100
   and 3,840 (greatest common divisor 20): 20, 10, 5. No film rate
   from 24 to 60 is on both lists.
2. Rule: make F safe for the slower, more visible source and bound the
   faster one by exposure. Choose 25 fps (n = 4 on the lamp).
3. At 180 degrees E = 1/50 s: 2 periods of the lamp (whole), 76.8
   periods of the wall, d = 0.2; ripple at most 0.2 / 76.8 = 0.3%. Pass.
4. Wall alone at 25 fps: 3840 / 25 = 153.6: not whole, but the bound is
   small. Done when each source has its own row.
5. If the wall's P is unknown: scrub the shutter in fine steps until
   the banding stops [S34203].

## Other rules kept from the earlier version

- Worked: P = 100 Hz, 24 fps, 172.8 degrees: E = 1/50 s = 2 periods.
  At 180 degrees E = 1/48 s = 2.08 periods: beats.
- Worked: P = 400 Hz (a common pixel-tape rate, WS2812B about 400 Hz
  [S34203]), E = 1/50 s = 8 periods: safe. E = 1/2000 s is a fifth
  of one period: bands badly.
- At 360 degrees whole-period exposure gives F = P / n; at 180 degrees
  it gives F = P / (2n) [S34202]. ETC's own list for 16,000 Hz at 180
  degrees includes 1250 fps [S34202]. By the formula 1250 fps gives
  E = 400 microseconds = 6.4 periods, not whole: leave it out and use
  400, 500, 667, 800, 1000, 1333, 1600, 2000, 4000.
- Longer exposure is more forgiving [S34203]. Slow motion with short
  shutters is the harshest test; a multi-kilohertz fixture is the safe
  specification [S34203].
- From 2 kHz up, normal rates (24 to 60 fps) rarely band; under about
  1 kHz banding can show, worse when dimmed [S34203]. [judgment]
  where it meets a specific fixture.

## Light quality: TLCI

A light that flickers can still render colour badly. Judge a fixture's
colour for camera by TLCI-2012, not CRI [S38805]. The index is Qa from
EBU Tech 3355 (March 2017 edition): only the 18 coloured patches of a
24-patch chart are scored; k = 3.16 and p = 2.4 are fixed; Qa = 50 is
set by a daylight fluorescent tube (colour error 3.16), the watershed
between lights a film editor can correct and lights not [S38805].
A fixture sheet with no TLCI means a chart frame at the venue. More on
CRI versus TLCI: the `colour-grading` pack,
`library/h3/chroma-and-illuminants.md`, section "CRI and TLCI".

The Qa scale has two labellings, by use [S38805]. Bars overlap; the
positions below are read from the printed chart (Figure 4) [judgment]:

| Qa about | Film-style (2012 tests) | Live multi-camera (2015) |
|---|---|---|
| 90 to 100 | Perfect | Very good |
| 80 to 90 | Easy to get most colours right | Very good to good |
| 60 to 70 | Can get some colours right | Good |
| 50 to 60 | Hard to get much right | Good to mediocre |
| 40 to 50 | Hard to get anything right | Mediocre |
| 0 to 30 | Too hard, not worth trying | Bad to very bad |

Film-style: cut and mixed, scored by grading artists in 2012. Live: scored
by television professionals in 2015. Use the film-style column for a
film or ad: footage is graded and cut with other lights.

Plan rule [judgment]: a key or fill fixture under Qa 70 on that
scale is replaced or tested with a chart; a gap row is written when
none is available. The reliability value on the result
must be under 1 for the figure to be credible [S38805].

## Checks

1. Every artificial-light shot lists P (or "unknown, test"), F, n, the
   angle and E in periods. Done when n or m is whole, or the ripple
   bound and a test are booked.
2. Every fixture named carries a TLCI Qa (film-style scale) or a booked
   chart frame. Done when no fixture row is blank.
3. No plan shortens the shutter to control exposure. Done when ND or
   aperture is named for each bright set.
