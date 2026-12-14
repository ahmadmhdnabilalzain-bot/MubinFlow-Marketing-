# Phone screens: peak brightness, surround, how to judge a grade

Verified: 2026-12-14

When you need X, read from the line of Y:
- The brightness a phone can reach: "Peak table".
- Why a peak figure is not a picture level: "What a peak means".
- How the viewing place changes a grade: "Surround and adaptation".
- How to judge a grade for phones without holding one: "Judging".
- Which grade fits which brief: "Choosing".

## When to use

Use when the audience is on phones (most UAE social and paid video)
and the grade must hold in a bright car park, a dark bedroom and a
brand-new HDR panel. Calibration of the grading room is
`../../playbooks/calibration-and-viewing.md`.

## Peak table

Vendor figures for flagship phones; they move yearly, so check the
vendor page for the model a client names:
- iPhone 15 Pro: 1000 nits maximum typical, 1600 nits peak for HDR,
  2000 nits peak outdoors; wide colour (P3); plays Dolby Vision, HDR10
  and HLG [S7016].
- Google Pixel (store page, December 2026): 3000 nits peak on the
  base Pixel 11 class and 3600 nits on the Pro class [S7017].
- Resolve's HDR table lists "OLED mobile phone brightness" at 700 nits
  as a class, and professional HDR displays at 1000 to 4000 nits
  [S7010].
- An SDR reference display is 100 nits; the SDR phone range is
  therefore not the HDR one [S7010].

Trap: quoting 3000 nits as if a face would be that bright. See below.

## What a peak means

HDR consumer screens have automatic brightness limiting: only a
share of the picture may reach peak at one time, which is why HDR
standards describe what displays can do and not how to use it [S7010].
A phone's outdoor "peak" is a small bright area in strong ambient
light, partly there to beat glare [judgment]. Rules that follow:
- Keep diffuse white (a shirt, a wall, paper) near 203 nits in HDR and
  100 nits in SDR; spend the extra range on sun glints, lamps and
  light sources [S7010].
- A grade that puts a face at 1000 nits is wrong on any screen.
- Do not use a phone's peak to justify a brighter SDR grade: SDR
  video is scaled by the phone's own brightness control, not by peak.

## Surround and adaptation

The same picture reads differently in a dark room, in office light and
outdoors under strong sun. Starting points [judgment], to be proved
on a test frame at the three conditions in "Judging":
- Dark surround (bedroom, cinema): the picture looks more contrasty
  and saturated; grade restraint, lift shadow detail a little.
- Bright surround (outdoors in the UAE midday): shadows fill with
  reflected light and look lifted; blacks read as grey and detail in
  the lowest 10% of the scale is lost; protect it with a gentle lift
  of the bottom, and keep midtone contrast firm.
- Simultaneous contrast: a colour looks different against a dark or a
  light neighbour. A brand colour in a lit shop sign and the same
  colour in a title card must be judged in their own frames.

Memory-colour work is in `memory-colours.md`.

## Judging

A model has no phone in hand; judge by numbers and renders:
1. Export three versions of the test frame set: as graded; shadows
   lifted 3 to 5 code points of 255; midtones brightened by 10% in
   linear light [judgment]. These imitate bright-surround viewing.
2. Check each on the waveform: detail in the lowest 10 to 15 percent
   of the scale should still separate (no merging of two dark tones).
3. Check skin and brand colours after each (`../../frameworks/
   measures-and-tolerances.md`).
4. For HDR, check the SDR fallback first; it is what most viewers get.
5. Ask the client or a person on a real phone for a screenshot at
   maximum brightness outdoors, and at 30% indoors; send the frames,
   not the film. Contacting real people is the owner's decision; ask once.

Depart when: the client's screens are known (a hotel lobby wall, a
kiosk): grade for that screen (`delivery-limits.md`).

## Choosing

- Phone-first paid social, SDR: grade SDR at 100 nits reference with a
  light shadow lift, test at the three conditions. Fits.
- Phone-first HLG for an HDR-capable audience: grade in PQ or HLG,
  check SDR fallback. Not for a client who cannot approve HDR.
- A spot that plays in a mall on a screen and on phones: two grades
  (`../../playbooks/variants-and-same-day.md`), not a compromise.
- Not suited: trusting the highest vendor peak as a target; judging on
  a desktop browser with a different brightness; grading only on a
  phone in a dark office.
