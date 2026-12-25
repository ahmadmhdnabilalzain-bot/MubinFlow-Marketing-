# Cinema and HDR finishing

Read only when a film goes to a cinema screen, an HDR wall or both.
Every number here belongs to the cinema job. Social and web pieces are
graded and delivered at the network's upload size, 1080p and 1920
wide at most (5ay), and in BT.709
SDR (masters-and-spec); never at cinema levels.

**Advice only: not a service we sell.** Our films are 1920 wide at most
(5ay); a 2K cinema container is a mastering house's work. A screen
owner's 4K file is their fact: we do not supply it.

## What a cinema master is

- A theatrical master targets DCI-P3 primaries with the DCI white
  point near x 0.314, y 0.351 (about 6,300 K, slightly green of D65),
  a pure 2.6 gamma and a nominal white of 48 cd per square metre
  (14 foot-lamberts) in a dark room [S31][S32]. Red is x 0.680,
  y 0.320; green 0.265, 0.690; blue 0.150, 0.060 [S32].
- SMPTE RP 431-2 defines the reference projector and room; the
  DCI specification defines the package [S31][S32]. A DCP is a
  Studio output in Resolve [S23]; the package is the Film Editor's.
- 48 cd per square metre is about half of a 100-nit SDR grading
  display. The same code values look dimmer, with deeper blacks and a
  lower surround. So a cinema grade is not a BT.709 grade relabelled.

## Make it as its own render

1. Grade in one wide working space (ACEScct or the engine's wide
   space [S26]); never in the cinema space.
2. Add one output transform for the cinema: P3 primaries, DCI white,
   gamma 2.6, 48 cd per square metre. Write the three of them in the
   pass `look` field. One display transform per master; never stacked
   on another master's transform.
3. Render the cinema master from the graded timeline. Do not take the
   SDR master and retag it: the primaries, the gamma (2.6 against
   about 2.4 or 2.2) and the white all differ, and a retag only
   shifts the picture.
4. The SDR BT.709 limited-range master is a second render with its own
   transform (and, where the picture needs it, its own trim: a cinema
   room forgives a dark dusk that a phone does not).
5. Probe each master for primaries, transfer, matrix, range and peak
   (tools.md). Write "to the spec supplied, probed". Never write
   "passes" or "cinema-approved".

## Cinema checks that differ from a phone

- Highlights: ceiling at or under 94 per cent still holds, but a
  clipped sky shows larger and hotter on a big screen. Keep clipped
  share under 1 per cent.
- Shadows: a dark room shows banding in a dusk sky. Work and render at
  10-bit or better; add 1 to 2 per cent grain only for dither
  [measures-and-tolerances].
- Saturation: P3 holds more red and green than BT.709. A BT.709 source
  put in a P3 container unchanged is read as under-saturated; convert
  by the working-space transform and do not stretch to "fill" P3.
- Titles: sit inside the cinema's title-safe area (its spec sheet).

## The spec sheet and the screen

- A pre-show spec sheet that gives "DCP, P3, 2.6" and no tolerance
  table is a format, not a limit. Ask the chain for its tolerance
  table, its container and its test slot. We deliver 1920 wide at
  most (5ay): say so when the sheet asks for 2K or 4K; a 4K file is
  marked "we do not supply it".
  Until they come, the numbers in this file are the working target
  [judgment].
- The system cannot see a cinema screen. The chain's test slot, and
  the release, stay with the client's authorised user (LEDGER 4a).
- The cinema master is the only place cinema numbers appear. The same
  film's social cut is made at 1080p at most.

## Worked arithmetic

Method: take the hero's median over the clip's median as p, check the
floor and ceiling raised to p. Invented numbers: a dusk aerial reads
median 47, floor 5, ceiling 98, 2.4 per cent at or above 98
(display-referred BT.709, 8-bit). The filmed hero reads median 38,
floor 3, ceiling 92. Match the generated to the filmed. A power move
on normalised luma: p = ln 0.38 / ln 0.47 = 1.28. Check: 0.05 to the
power 1.28 is 0.022 (floor 2); 0.98 to 1.28 is 0.974 (ceiling 97.4).
Pixels at 1.0 stay at 1.0, so a soft sky window compresses 100 to 97
into 94 or below. A global gain of 38 over 47 (0.81) would drop the
ceiling to about 79 and flatten the picture.
Re-read after the move; the engine's power acts in its own space.

## Failure modes

- Cinema numbers used on a social piece.
- One file retagged for three screens.
- "Passes" written for a master no one has projected.
- Generated shots stretched into a cinema master by inverse tone
  mapping.

## Choosing

- A cinema screen: a separate render at cinema levels, checked against
  the cinema's spec sheet. Not the social master re-labelled.
- An HDR wall: an HDR master with metadata. Not an SDR file stretched.
- A film that also goes to social: keep the SDR grade the master for
  those, and make the cinema render its own. Not one file for both.
- No spec sheet: ask for one, or say the render is unproved. Not an
  assumed figure.

Traps: cinema levels leaked into a web export; a trim written before
the grade was locked.

Reopen if: the venue or the spec sheet changes.
