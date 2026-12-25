# Playbook: set safety, risk assessment and data offload

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. T44, T46, T22. No UAE occupational-safety rule
was read for this file; the rules of law belong to the `compliance`
pack and the permit holder. What follows is the producer's method,
not a statement that a shoot is compliant. [judgment]

## When to use, and when not

Use for any shoot with a crew. Not for a client's staff filming a phone
clip at their desk.

## Risk assessment: one page per shoot

1. **List hazards** per location and per scene: heat, height, water,
   vehicles, traffic, electricity, rigging, crowd, animals, fire,
   drone, children, sharp props.
2. **Rate** each: chance (low, medium, high) and harm (minor,
   serious).
3. **Control** each: remove it, change the method, guard it, or
   brief and train. Write the control, the person, the time.
4. **Name** a safety officer, the first aider, and the nearest
   hospital with a route.
5. **Brief** the whole crew at the start of day, once, with the exits,
   the meeting point and the "stop" call.
6. **Review** at lunch and after any change.
7. **Record** any injury or near miss the same day; tell the
   insurer's broker (`contingency-and-insurance.md`).

## The heat plan

- Shade and a cooled rest area close to the set.
- Water and salts always available, not on request.
- A rest rule per hour of direct sun, set by the safety officer.
- The right to stop the day if any person shows heat illness.
- Dress and make-up planned so that talent is not in layers in the
  sun; see `uae-shoot-windows.md`.

## Special cases

- **Drone:** observer, no-fly zone, crowd distance, pilot papers.
- **Vehicles:** a marshal, a closed set, a driver's licence check.
- **Children:** a guardian on set, shorter hours, a quiet space.
- **Height and rigging:** harness and a qualified rigger.
- **Fire, smoke and pyrotechnics:** a licensed specialist only; the
  agent never plans a flame on set without one.

## Data offload (the DIT routine)

1. **Two copies before the card is cleared.** Copy the card to two
   separate drives; never format a card until both copies are
   checked and a second person agrees.
2. **Checksum.** Write a manifest of file hashes at the source and
   verify each copy against it. Run here:
   `sha256sum *.mp4 > manifest.sha256` on the card, then
   `sha256sum -c ../manifest.sha256` in each copy. On a good copy
   it printed `A001_C001.mp4: OK`; after one byte was changed in a
   copy it printed `FAILED` and "1 computed checksum did NOT match".
   For a record that travels with the media: ASC MHL, flags in
   `playbooks/storage-and-disclosure.md`.
3. **Probe.** `ffprobe -v error -show_entries
   stream=codec_name,width,height,r_frame_rate,duration -of
   default=nw=1 file` gave `h264`, `320`, `180`, `25/1`, `2.000000`
   for a test clip; compare each clip with the capture plan
   (`video-production/capture-fundamentals.md`).
4. **Naming.** Camera roll, then clip; one folder per day; the
   manifest next to it.
5. **Third copy** off site or in the client's storage the same
   evening.
6. **Log.** A sheet: card, time, who copied, checks passed.
7. **Hand-off.** The editor gets the proxies and the manifest; see
   `video-editing/media-management.md`.

## Rules

1. **No format rule.** Cards are not cleared on the shoot day if the
   plan allows; keep them until the edit is checked.
2. **Two-person rule.** The person who copied is not the only one who
   verifies.
3. **Stop rule.** Anyone may stop for safety; no one is blamed.
4. **Incident rule.** After any incident, stop work, protect people,
   record, notify.

## Choosing

- **Full DIT on set** fits a camera that records large files or a
  day with no second chance. It does not fit a phone shoot.
- **Offload at end of day by the producer** fits a small shoot.
  It does not fit a shoot with a drone and a second camera.
- **Checksum copy tool** fits any size. It does not fit a plain
  drag-and-drop, which gives no proof.
- **Cloud copy** fits a connected location. It does not fit a desert
  shoot with no signal.

## Worked example (invented)

Daleel Home Care, two cameras, one day: two copies at lunch and
two at wrap, each with a manifest; one clip fails its check and is
re-copied before the card is cleared.

## Run here

ffmpeg and ffprobe, and `sha256sum`, were run on a generated test
clip (shown above). No safety rule was read.
