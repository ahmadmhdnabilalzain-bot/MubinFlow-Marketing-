# Playbook: asking for photographs, against a clock

Verified: 2026-12-11

## Trigger

A real product (a bottle, a pack, a device, a label) must appear and the
photographs on hand do not show every side the shot needs, or the launch
has a fixed slot. No usable picture, no generation: this playbook asks
for the right pictures and runs the hours.

## Inputs

The photographs on hand with size and angle, the shot list, the
deadline in hours, the printer's or designer's vector artwork for any
label, who photographs (the client, a studio) and who composites.

## Choosing

- Ask for pictures: any side never photographed; a model never draws it.
- Change the shot: a push-in on one seen side needs no more pictures.
- Run the clock: a fixed launch slot; hours to the photographer and the
  composite are written backward from air.
Near alternative: a 3D model from the manufacturer's files; fits a
product that turns, when the files exist.

## Steps

1. List what the shot list needs to see: each side the camera will
   show. A turn shows every side; a push-in on the front shows one. Mark
   each side as seen, blurred, glared or never photographed. A side
   never photographed is not drawn by a model: the shot is changed or
   the picture is asked for. Done when each side has a status.
2. Write the photo request as a spec the client can hand to a
   photographer:
   - four sides (front, back, left, right) square on, then the cap or
     base top and underside;
   - 45 degree views of each corner for the turn;
   - soft light from a large source, two sides, a white card opposite,
     a polariser or a tilted angle against glare, no flash;
   - 3000 pixels on the long side or more, RAW or the least compressed
     file, a grey card or a ruler in one frame for colour and scale;
   - plain background, the product centred with a margin, sharp edges,
     the label flat to the lens in one frame.
   Done when the spec fits one page.
3. The label is never restored from a blurred photograph. A model
   redraws it: Arabic letters change shape, dots move. The source is the
   printer's vector file (SVG or PDF) or a new sharp photograph. Ask for
   the vector file in the same message. "Restore" is named as redrawing
   in the note to the client.
4. Set the clock backwards from the slot, with a reserve (48 hours:
   request by hour 4, photographs in by hour 18, plates made by hour 36,
   composite and review by hour 46, a 2 hour reserve). Any step that
   slips moves the fall-back in, never the review out. Done when each
   hour has an owner.
5. The fall-back that needs no new photograph shows only seen sides: a
   front view, a slow push-in, a macro on the visible cap. A 360 degree
   turn is offered only from new photographs or from a 3D model built
   from them; a turn from two front photographs invents the back.
6. Generate product-free plates (smoke, liquid, light, a surface) while
   waiting; the real bottle is tracked into them by the compositor and
   the pixels are the photograph's, not a model's. Hands are out of
   frame, since fingers fail. Save the plates against the shot id.

7. Write the money table before any call. One row per plate: shot id,
   made seconds (cut plus 1 s handles each end), unit price with its
   date and `[provisional]` until the host estimates it, attempts, worst
   case. Then: the sum, the spend limit (reserve / 1.15, so the 15 per
   cent hold sits inside the reserve), the hold (reserve minus limit)
   and the room left. Method: made seconds x price x attempts = worst
   case; the sum of worst cases must be at or
   under the spend limit. The photographs and the compositor's hours
   are not generation spend: list them beside it as the client's and the
   compositor's lines. Done when the table closes under the limit; if
   not, drop a plate, not the model.

## Decision points

- The photographs arrive at hour 22: drop the turn, run the fall-back.
- The client sends a render of the bottle: it is a render, not the
  product; only the photograph or the artwork is the truth.
- A 4K upscale to "look like cinema": only on a written brief, and the
  platform decides whether it is kept.

## Output

The photo request page, the clock table, the side status table, the
plate list, the money table and the fall-back shot list.

## Failure modes

- Asking a model to restore a label.
- A turn from front photographs only.
- The clock with no reserve, so the review is skipped.

## Effort

An hour to write the request; the rest is the clock.
Example: [coffee tin photo request](../examples/tin-photo-request.md).
