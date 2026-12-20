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
  new order priced like the first render, never inside the total.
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
- Pricing the render at a per-post rate or as generated film seconds.
- Applying 1 / 0.9 to GPU time.
- Taking the average test frame, not the slowest.
- Forgetting that the boot is billed, then finding a 20% miss.

## Pod or serverless, read 2026-12-14 [S12601]
- A pod is billed by the second for compute and storage, no fee for
  data in or out; it needs one hour of credit to start; savings plans
  are deprecated and are not used [S21].
- Serverless bills a worker from start to full stop, rounded up to the
  second: cold start (including a model loaded into GPU memory),
  execution, and the idle timeout (default 5 seconds) [S20]. Flex
  workers scale to zero; active workers run 24/7 [S20]. A model pulled
  from the internet at start-up is billed; a cached model is not.
- Storage, per GB a month [S20][S21]: container disk 0.10, erased when
  the pod stops; volume disk 0.10 running and 0.20 stopped; network
  volume 0.07 under 1 TB and 0.05 over. A stopped pod with a volume
  still bills the 0.20: delete it, do not park it.
- An account spend limit of USD 80 an hour applies by default [S20]; a
  pod stops when the balance reaches zero and, with no network volume,
  is terminated and its data lost [S21].

## Rule, start, depart, trap
- Rule: a render is machine time measured on the target card, priced
  by the second, with the boot named.
- Start: one pod, the smallest card whose memory holds the scene, the
  slowest test frame, 20% allowance. Depart: serverless flex when
  frames arrive in bursts across weeks and the boot is measured;
  never active workers for a client sheet (24/7 is a shared cost).
- Trap: pricing the idle hour after the last frame, or a stopped pod
  with a volume, as nothing.

## Choosing
- Pod: one scene, one render, then stop. Fits a packshot or a
  flythrough with a known frame time. Not for bursty traffic.
- Serverless flex: repeat renders of one packaged scene on request.
  Not for a scene that loads a large model each time (the cold start
  is billed). Near alternative, active workers: only when latency
  matters; not chosen because the idle cost is not the client's.
- Card by memory first, then price (A40 0.59 against L40S 1.09 is no
  saving when the scene needs 48 GB and the A40 runs out of time).
