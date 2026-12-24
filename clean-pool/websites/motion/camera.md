# Movement: camera, cloud and film tied to scroll

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

B26 bans taking the scroll away from the visitor: locking it, slowing
it, forcing jumps, a smooth-scroll library. A camera, film or scene that
follows the native scroll is wanted (C82); every recipe here reads it.

## M7. A camera that dives from room to room

When: the place is the idea (T6).
1. H2's tall track (400vh) and pinned stage with `perspective:1200px`.
2. Rooms stand 1600 px apart in depth; progress moves the whole world
   forward: `translateZ(calc(var(--p)*3200px))` for three rooms.
3. Hide rooms behind the camera and far ahead (`visibility`).
```css
.stage{position:sticky;top:0;height:100svh;overflow:hidden;
  perspective:1200px}
.world,.room{position:absolute;inset:0;transform-style:preserve-3d}
.room{transform:translateZ(calc(var(--n)*-1600px))}
.world{transform:translateZ(calc(var(--p,0)*3200px))}
```
Phone: same dive, each room's picture cut upright. Reduced motion: rooms
stacked and static. Measured: rooms 1, then 2, then 3, and back; 58-61
frames a second (plain boxes). Case: kriss-ai 19-24, montfort 13-18.

## M8. Cloud or matter that hides a change

1. The cloud, steam, dust or fabric is a picture or film made by our
   models on a clear or dark ground; code never draws it (B14).
2. It is thickest half way between two states; swap under it:
   `c=Math.max(0,1-Math.abs(at%1-.5)*5)`, its opacity, `at` = room number.
3. It takes no taps (`pointer-events:none`) and is gone at rest.
Phone: the same plate, cropped. Case: igloo-inc 11-16, montfort 19-24.

## M12. Film scrubbed by the scroll

Encode with a key frame every 6 frames (`-g 6 -an`); H2's track, a
`muted playsinline` video pinned, and each frame:
`if(v.duration&&!v.seeking)v.currentTime=p*(v.duration-.05)`, asked again
on `seeked`. Phone: a lighter cut. Reduced motion: the still. Measured: 0,
about 2.9 of 6 s at half, 0 again. Case: anduril 19-24.
