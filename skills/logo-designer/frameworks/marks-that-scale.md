# Framework: marks that scale

Verified: 2026-12-11

## When to use

Use it to decide the set of forms a mark needs and its minimum
sizes. A mark that scales is a small family, not one drawing
[judgment].

## The set

- Favicon, 16 and 32 px: the mark alone, simplified; no thin
  strokes, no text.
- App icon: mark alone on a ground; art inside the safe zone.
- Avatar (round crop): mark alone, centred, fits a circle.
- Full lockup: mark and wordmark; 80 px wide minimum.
- Compact: wordmark or mark alone, when the name is over about 14
  characters.
- Signage and billboard: full lockup, flat, no gradients.
- Embroidery and engraving: one colour, thicker; the maker sets the
  minimum line, so ask and record it.

## How

1. Draw an optical size for small use: heavier, more open spacing.
   It beats a scaled copy. Store it as a second shape in the
   decision data.
2. Set clear space as x, a fraction of the mark's height, and the
   count of x; use 0.5x for small sizes [judgment].
3. Set minimum sizes: print 20 mm wide, screen 80 px wide for the
   lockup, 24 px for the icon [judgment].
4. Check legibility at the smallest stated size with the kit.
5. For anything over A3, deliver vector only. Ask a large-format
   printer for its profile before converting colour.
6. For a sign, view the mark at 1 m wide from 10 m; it must read in
   three seconds [judgment].

## Livery, tail and wall

A mark seen from far is read by angle, not by size. The angle is
2 x atan(h / 2d); for a tail 7.5 m high seen from 100 m it is
about 4.3 degrees. The eye resolves about one minute of arc
(0.00029 radian), which is 29 mm at 100 m; a stroke read at a glance
needs about three times that, so about 90 mm [norm, confirm by
a blur test]. On a 7.5 m tail that is 1.2 per cent of the height: the
finest stroke and the finest gap are at least 1.2 units of a
100-unit master.

1. Flat colour. A livery is paint: no gradient, no glow, no shadow;
   two or three flat colours at most, each a named paint reference.
   Test the flat twin, not the gradient the client likes.
2. Distance row: render the master at the ratio of the distance (a
   7.5 m tail at 100 m is a 75 px mark viewed from 1 m) and blur it
   at the angle; the silhouette must stay the mark.
3. Brass or any one-colour metal: test as one colour, reversed on a
   mid grey (about 50 per cent). Brass on mid grey can be only about
   1.8 to 1 in luminance [norm, measure with the kit's contrast
   check], so the shape must carry the mark; add relief or stand-off
   from the wall, or set it on a dark panel.
4. Reversed: white or light on the dark livery; check that thin parts
   do not vanish.
5. Record the viewing distance, the colour references and the result
   beside the route.

## Icons

- Android adaptive: each layer 108 by 108 dp; background opaque;
  foreground may be transparent; keep the mark inside a 66 by 66 dp
  safe zone; a monochrome layer supports themed icons [S4]; the
  visible mask is about 72 by 72 dp [S5].
- Apple: icons are a background layer and foreground layers put
  together in the maker's tool; supply square, unmasked layers (SVG
  preferred); the system adds rounded corners [S6]. The layer canvas
  size was not confirmed: read Apple's current page before stating it
  [unverified]. The client's developer assembles the final icon.
- Web: an SVG favicon with dark mode by a media query inside the SVG,
  an ICO fallback, a 180 px touch icon, 192 and 512 px manifest
  icons, and a maskable 512 [S3]. Sources differ on the ICO sizes
  [unverified].

## Worked mini-example

Daleel Home Care mark: a house with a wrench notch. At 16 px the
notch fills; the small form drops it and keeps the roof line.
Serving the favicon as its own file is how the small master is
deployed; it is not an argument against it. The favicon file is the
small master, so supplying it is the deployment step.

### Rule: a failing size gets its own master

When a table of placements shows a failing size, the fix is the master
drawn for that size, uploaded as that file. Do not swap the whole
mark for a one-colour mark to fix one size. Check value per
impression, not only totals: a placement seen a thousand times a day
at 16 px outweighs one seen twice at poster size, so rank the sizes by
impressions before deciding which fails the client most
[judgment].

## Failure modes

- A gradient mark on a favicon: muddy; supply the flat twin.
- A maskable icon with art outside the safe zone: cropped by the
  circle.
- A square iOS layer with transparent corners: looks broken.
