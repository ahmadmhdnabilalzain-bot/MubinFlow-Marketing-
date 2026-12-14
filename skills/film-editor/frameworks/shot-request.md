# Shot request (to the `generation-specialist`, via the Director)

Verified: 2026-12-14

Used only after the edit has failed: the clean frames cannot cover the
need. The editor orders nothing and spends nothing. One request per shot.

## Fields

- Request id and film, version.
- The slot: timeline frames it fills and why the cut needs it (the
  line it covers, the beat it meets, the length of the gap).
- Frames needed: the length of the slot, plus 12 each end for handles
  (a clip is weakest at its start and end).
- The look it must match: neighbouring shots by id, their light, lens,
  colour and grain, one still from each.
- The fault in what exists: the clip id, the frames, the named fault
  from the [faults](../frameworks/generated-faults.md) catalogue, and the
  frame where it begins.
- The ratio and size it must be made at: the film's, and for a vertical
  version the vertical ratio at its own size, not a crop of the wide.
- What it must not contain: lettering, hands in close, a face held more
  than the window, a flash.
- What stays: the accepted attempt's frames that can be used, so the
  retry is cheap.
- The cost in attempts the editor expects, as a number only if the plan
  gives one; the decision is the Director's.

## Example row

Request R-01, `kb_c0501`: slot frames 540 to 569 (30), needs 54 frames
with handles; fault in c08 from frame 67 (wheels pass through body);
make at 1920 x 1080, 24 fps; match c06 and c03 stills; no lettering.

## Choosing

- **Ask for a shot** only after the edit has failed: the clean frames
  cannot cover the need; a gap under 5 per cent is closed by choice and
  speed first (see [clean
  frames](../playbooks/clean-frames-and-shot-request.md)).
- **One request per shot**, with the fault, the frames and the look; the
  editor orders nothing and spends nothing.
- **Group by look** only in the playbook's grouped request, never in one
  row.
