# GPU render lines

Use for a rendered or 3D shot: a Blender packshot, a flythrough, a
simulation. The cost is machine time, measured, never a generation.

## What is billed
RunPod bills a machine by the second from the moment it starts
until it stops [S20][S21]. That includes the boot: starting the
container, loading the scene, and on serverless the cold start while
a worker loads its model [S20]. It does not bill a machine that has
stopped. Storage is billed on top (a volume is USD 0.10 a GB a month
running) and is part of the shared lines only when the agency keeps
one.

## The formula
- Frames = seconds delivered x frames a second (24 for film, 25 or
  30 where the brief says).
- Seconds a frame = the slowest of three test frames (first,
  hardest, last) rendered on the target machine
  ([Blender](../../blender/render-engines-and-cost.md)).
- Render hours = frames x seconds a frame / 3,600.
- Render cost (USD) = render hours x price an hour (L40S 1.09, RTX
  4090 0.89, A40 0.59, RTX 5090 1.39 [S6]).
- Boot and upload allowance = 20% of the render cost [judgment], the
  figure the Blender pack carries for boot, upload and failures. A
  measured boot (minutes to start and load, times the hourly price)
  replaces the 20% when the account has one, named on the sheet.
- Line = render cost + allowance, shown as two figures.

No 1 / 0.9 is applied. The 90% rule is for generated media that
fails and is re-made; a render is deterministic, and its failures
(a node drops, a frame errors) are what the 20% covers.

## Worked: a 12-second packshot at 24 frames a second
- Frames: 12 x 24 = 288.
- Test frames took 52, 71 and 49 seconds: use 71.
- Hours: 288 x 71 / 3,600 = 5.68 hours.
- L40S at 1.09: USD 6.19. Allowance 20%: 1.24. Line USD 7.43.
- On an RTX 4090 at 0.89 the same job is USD 5.06 plus 1.01, but a
  scene over 24 GB needs the 48 GB card; the card is chosen by memory
  first, price second.

## What else a render brings
- Frames are not seconds of billing: a 15-second film at 24 frames is
  360 frames; at 25 it is 375. Use the brief's rate.
- The voice, music, the read of the cut and the Claude runs for a
  rendered shot are priced as for any film, on delivered seconds.
- A client revision that re-renders frames is a revision block or a
  change order priced like the first render, never inside the total.
- Two full re-renders for notes triple a render; the sheet sells one
  round, apart.

## Steps
1. Get the measured seconds a frame from the Generation Specialist or
   the studio's test render. Done when the sheet names who measured
   it and on which card.
2. If there is no measurement, take the Blender pack's example
   figure, tag `[unverified]`, and tell the Managing Director.
3. Compute hours, cost, allowance. Done when the line shows frames,
   seconds a frame, hours, price an hour, date and source.
4. Stop-machine duty is not a cost: an idle pod is the dearest
   mistake, so the sheet says the job is stopped at the end.

## Failure modes
- Pricing the render at a per-post rate or as Seedance seconds.
- Applying 1 / 0.9 to GPU time.
- Taking the average test frame, not the slowest.
- Forgetting that the boot is billed, then finding a 20% miss.
