# Display probes and profiling: what a colourist without a probe does

Verified: 2026-12-14

When you need X, read from the line of Y:
- What a probe measures and the open software for it: "What a probe is".
- What ran here, and what cannot run without hardware: "Ran here".
- What to do on a job when no probe exists: "Without a probe".
- When a client's own probe or screen report matters: "Reading a report".
- Which route fits which brief: "Choosing".

## When to use

Use it when a brief names a monitor, a wall or a "calibrated" screen,
or asks the colourist to calibrate. The agency has no probe and a model
has no hands; the standing rule is to judge by numbers and scopes
(`../../playbooks/calibration-and-viewing.md`,
`../../frameworks/measures-and-tolerances.md`). This file adds the
knowledge of the probe route so the agent can read a report, brief a
person who holds a probe, and say what a number from one means.
Everything below that says "ran" ran on 14 Dec 2026.

## What a probe is

- A colorimeter reads the light of a display through filters. It is
  fast and cheap and drifts from a true reading unless corrected for the
  display's primaries. A spectrometer reads the spectrum and is more
  exact and slower and dearer [S10705].
- ArgyllCMS is open software for this: its tools are licensed AGPL
  (current version 3.5.0, 4 Feb 2026 on its home page) [S10705]. Its
  instrument list names many colorimeters and spectrometers, among them
  the X-Rite and Calibrite i1 Display family, the ColorMunki Display,
  the Klein K10-A, and tele-spectro-radiometers for emissive displays
  [S10705]. `dispcal` calibrates a display to a target white point,
  brightness and gamma and writes a calibration curve; `dispread` and
  `colprof` then measure and build an ICC profile [unverified].
- A colorimeter correction matrix (a `.ccmx` file) or a spectral sample
  set (`.ccss`) corrects a colorimeter for one display type; without
  one, a wide-gamut or OLED panel reads wrong [S10705].
- A profile does not change the picture: it describes the display so
  colour-managed software can convert for it. A calibration changes the
  display's own response. Two different jobs; say which one is meant.
- The targets: white point (D65 for most video), peak brightness, and a
  gamma or the BT.1886 curve for SDR video; the agency's targets are
  in `calibration-and-viewing.md` [S10705][judgment].

## Ran here

- `apt-get install argyll` gave ArgyllCMS 3.1.0 (the Ubuntu build).
  `dispcal` started and printed its version and the AGPL licence;
  with no arguments it stops: "Diagnostic: Too few arguments". It was
  not run with an instrument, so it measured nothing.
- `targen -d3 -f 9 patches` wrote a nine-patch chart (white, black, a
  yellow, repeated) in a `.ti1` file: the list of colours a probe would
  be asked to read.
- `ociobakelut --inputspace "sRGB Encoded Rec.709 (sRGB)" --outputspace
  "Gamma 2.2 Encoded Rec.709" --format icc` wrote a 394,088-byte ICC
  file whose header reads as a display ("mntr") profile with RGB data
  space and a Lab connection space. It is a profile of a computed path,
  not a measurement of any screen: never present it as one
  (`ocio-tools-and-lut-baking.md`).
Not run: any measurement. No probe, no panel, so every real reading
and every profile of a real screen is not done and is not claimed.

## Without a probe

Rule: the agent states that the grade is judged on scopes and numbers,
and that a screen's real response is unknown. It then:
- grades inside tolerances measured on the file, not on a screen;
- asks the client for the screen's make and model and its own colour
  report where one exists, and treats a stated figure as the client's
  claim (a manufacturer's figure is not a measurement of that unit);
- keeps highlights and skin inside the safe bands for phone-class
  screens (`../h3/phone-screens-and-peaks.md`);
- delivers a note of the viewing conditions it assumed.
Trap: telling a client "this is calibrated" or "this matches your
screen". It matches the numbers; the screen is unknown.
Trap: using a laptop's built-in "true tone" or automatic white point
for any judgement; the white moves with the room.

## Reading a report

When a person holds a probe and sends numbers:
- White point as xy or kelvin: D65 is about x 0.3127, y 0.3290; a
  stated 6500 K is near it but not the same point, because the daylight
  locus differs from the blackbody locus, so ask for xy [judgment].
- Peak and black in nits; contrast is their ratio. An LCD with a black
  of 0.1 nit and a peak of 300 has a ratio of 3,000 to 1.
- Gamma or a curve measured at grey steps: ask for steps, not one
  number.
- Delta E per patch: ask which formula and which patches. Do not
  compare a Delta E 1976 to a CIEDE2000 value.
Rule: a report without the instrument, its correction file and the
date is a claim, not a calibration.

## Choosing

- A client with a colour-critical print or product job and a probe:
  have them run ArgyllCMS or their own suite and send the report; the
  agent reads it with the list above. Not a guess from a photograph of
  the screen.
- A social film for phones: no probe needed; phone-class emulation
  and numbers. Not a calibration: phone screens are uncontrolled.
- A cinema or a broadcast master: needs a reference display and a
  qualified suite; needs the owner and a post house
  (`../../frameworks/cinema-and-hdr-finishing.md`). Not a probed laptop.
- A client asks the agency to buy a probe: it needs the owner; the
  agency's route is numbers, and one probe does not make a reference
  display.
