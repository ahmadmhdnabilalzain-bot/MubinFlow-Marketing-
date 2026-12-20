# Playbook: the same room across shots, and a property walk-through

Verified: 2026-12-10

## Trigger

A piece shows one room, flat, villa, shop or lobby in more than one
shot or angle, or a walk-through of a venue (hotel, showroom, shop). A
property listing is served (4hb) but held until its advertising permit number
and QR code are on the piece; label a render an artist's impression.
Gap G12; route file `docs/benchmarks/routes/g12-*.md`. Built on
[make a full film](make-a-full-film.md) and
[product and place fidelity](product-and-place-fidelity.md).

## Inputs

The client's photographs: 8 or more a room, wide and corner angles,
taken at one hour, with the floor plan. For a plan with no
photographs, a 3D model or the architect's renders. The continuity sheet
place block, the signed `production-plan`. People in the tour are generated
characters ([Generated characters](ai-characters-across-shots.md)).

## Choosing

- Locked wide photograph per room, a still per angle before motion: the
  default for a repeated room.
- Client 3D model or architect renders: a plan with no photographs.
- Near alternative: a generated room from words; never for a named
  venue; and a property listing is held until its permit is on file (4hb).

## Steps

1. Audit the photographs room by room: count windows, doors, fixed
   furniture, floor, ceiling and wall finish, light direction. Done when
   each room has a one-sentence layout line ("windows left, island
   centre, door behind camera") that the photographs support.
2. Pick one wide photograph per room as the locked reference: widest,
   sharpest, light clear. It goes first in the references of every shot
   and still of that room. Done when each room names its locked photo.
3. Make a still of every angle you need before any motion: the locked
   photograph plus the other photographs of the room as references, the
   layout line pasted word for word, one angle a still. Done when each
   still is laid beside the photographs and layout, window count and
   finishes agree.
4. Shoot each angle as one camera move of one shot (push-in, slow pan,
   track), 8 seconds at most, from its approved still. Walk-through
   order follows the floor plan: door, living area, kitchen, bedroom.
   Done when each shot row names the still it starts from.
5. Reverse shots and returns: set the camera on the same side of the
   room as the plan says; a return to a room starts from that room's
   locked photograph, not from the last frame of another shot.
6. Drift check on first, middle and last frame of each shot against the
   photographs: window and door count, furniture position, finishes,
   view out of the window. A drifted shot goes back to its still.
7. Anything the photographs do not show is removed or hidden by framing:
   no rooms, balcony, view or amenity is invented. Each frame that is
   generated carries the "generated" label the proof plan sets.
8. Order and cut on the plan, not on the nicest frames, so the walk
   reads as a walk. Hand the editor the shot list by room.

## Decision points

- Photographs cover a room in only one angle: make no new angle of it
  in motion; use a slow push or hold on the real photograph.
- A precise walk-through of a showroom or fit-out with no
  photographs: build it in Blender (`skills/blender`) so layout is exact; label
  it as a render of the plan, never as the finished space.
- The photographs differ in hour or white balance: grade the stills to
  one light before they are references; do not mix them as they came.
- The client wants rooms to look larger or brighter than they are:
  refuse the change; it is a misleading claim about the venue.
- Model does not hold: lower the number of references on the shot to the
  locked photograph and one angle; more is not better past 8 subjects.

## Output

Per-room layout lines, locked photograph ids, the still list, the shot
list in plan order, drift rows, and the "generated" label rows.

## Failure modes

- A tour of rooms for which there is no photograph.
- The layout described again, differently, in each prompt.
- A return to a room started from another room's last frame.
- Light that changes between rooms with no reason.
- A view that the window does not have.

## Effort

An hour to audit and sheet a four-room unit; ten minutes a shot to
check. Cost: see the route file; proof PT12 is the first test.
