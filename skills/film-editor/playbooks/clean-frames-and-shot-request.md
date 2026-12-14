# Playbook: clean frames and the shot request

Verified: 2026-12-14

## Trigger

A plan needs more picture than the accepted clips seem to give, or one
slot has no usable shot. Read before asking for anything.

## Steps

1. Build the ledger: one row per clip, with window in, window out and
   clean frames (out - in + 1, inclusive). Sum it. Done when each row
   has its fault outside the window written.
2. Build the demand: for each slot the frames it needs, from the plan,
   the voice or the music, plus handles of 6 frames each side for a join
   that needs one. Sum it. Compare with the ledger, slot by slot and in
   total.
3. Close the gap by the cheapest cure first, and stop when it closes:
   a. use the middle of a clip in a second window if the window is
      longer than one shot needs (a 97-frame window gives two shots of 40);
   b. a crop to a second framing, if the pixels allow
      ([reframing](../frameworks/reframing.md)); frames are the same
      clean frames, only the view changes;
   c. a shorter whole-bar length ([trailer](cut-a-trailer.md)) or a
      shorter film, offered to the Director with the numbers;
   d. speed between 90 and 125 per cent; it moves a gap by one part in ten
      at the most: clean / 0.9 frames, so 800 frames give 889;
   e. a still with a push ([one source](one-source-many-angles.md));
   f. only then a shot request.
4. Never close a gap by a loop, a reverse, a freeze with no reason or a
   slow motion that exposes a fault. These are faults of the cut.
5. Write the request with the [shot request](../frameworks/shot-request.md):
   the slot, the frames with handles, the fault by name, the look to match,
   the ratio. A vertical need is a vertical shot, not a crop.
6. Send it to the Director. The `generation-specialist` makes the shot; you
   spend nothing, and the cut proceeds meanwhile with a placeholder marked
   as one, not shown outside.
7. When the shot arrives, run the intake again for its window before it
   enters the cut.

## Decision points

- The gap is under 5 per cent of the picture: close it by choice and
  speed before asking.
- Several slots lack shots: group them in one request by look, so the
  generation is planned once.
- The cut works short: say so and keep the money.

## Quality gate

The ledger and the demand are written in frames; the request names a fault
and a frame; nothing is looped.

## Failure modes

- Asking for a shot before counting.
- Counting a clip's file length as its clean length.
- Using a window twice at one place so a viewer sees the same move.

## Effort

20 minutes for a ledger and a request.

## Choosing

- **Close the gap by choice and speed** fits a gap under 5 per cent of
  the picture; **ask for a shot** fits more.
- **One request grouped by look** fits several slots without shots; one
  request per slot costs more attempts.
- **Keep the cut short and the money** fits a cut that works short.
- **Name the fault, the frames and the look** in every request; "make it
  better" is rejected.
