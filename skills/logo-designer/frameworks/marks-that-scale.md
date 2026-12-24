# Framework: marks that scale

Verified: 2026-12-14

## When to use

Use it to decide the set of forms a mark needs and its minimum
sizes. A mark that scales is a small family, not one drawing
[judgment].

## The set

- Favicon, 16 and 32 px: the mark alone, simplified; no thin
  strokes, no text.
- App icon: mark alone on a ground; art inside the safe zone.
- Inbox logo for email (BIMI): its file format and conditions are
  owned by the `crm-email-specialist` pack, file
  `frameworks/email-authentication.md`. Add a usage row and a
  check-plan row ([check plan](check-plan.md)); write no BIMI fact
  here.
- Avatar (round crop): mark alone, centred, fits a circle.
- Full lockup: mark and wordmark; on screen never under 80 px wide
  (the kit default is 96 px).
- Compact: wordmark or mark alone, when the name is over about 14
  characters.
- Signage and billboard: full lockup, flat, no gradients.
- Embroidery and engraving: one colour, thicker; the maker sets the
  minimum line: the client asks it and we record it.

## How

1. Draw an optical size for small use: heavier, more open spacing.
   It beats a scaled copy. Store it as a second shape in the
   decision data.
2. Set clear space as x, a fraction of the mark's height, and the
   count of x; use 0.5x for small sizes [judgment].
3. Set minimum sizes. This file is the one source for them; the
   other files link here. Floor from the owner's logo rules (item
   106): the mark is tested at 16 px (favicon) and 32 px (mobile
   navbar). Print 20 mm wide; screen 96 px for the lockup (80 floor);
   24 px for the icon [judgment].
4. Check legibility at the smallest stated size with the kit.
5. For anything over A3, deliver vector only. The client asks its large-format
   printer for the profile before converting colour.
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
   two flat colours at most (an existing client brand keeps its own
   logo colours), each a named paint reference.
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
  safe zone; a monochrome layer supports themed icons [S38202]. The
  72 dp visible mask of an older secondary source [S5] is not on the
  current page: do not quote it. Maskable web icons: the safe zone is
  a circle of radius 40% [S38200]. Spec, mask preview and device
  plan: [app icon spec](app-icon-spec.md).
- Apple: icons are a background layer and foreground layers put
  together in the maker's tool; supply square, unmasked layers (SVG
  preferred); the system adds rounded corners [S6]. Apple's page,
  read 14 Dec 2026, gives the layout size: 1024 by 1024 px for iOS,
  iPadOS, macOS and visionOS, 1088 by 1088 for watchOS, 800 by 480 for
  tvOS; colour spaces sRGB, Gray Gamma 2.2 and Display P3 [S15206].
  The client's developer assembles the final icon.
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

## Vendor rules for small and themed icons, read 14 Dec 2026

- Apple: put text in an icon only when essential; use the first letter
  as a mnemonic at most; avoid thin lines and sharp corners, which
  lose crispness small; leave highlights, shadows, blurs and glows to
  the system; keep the same features in default, dark, clear and
  tinted appearances; use vector layers, text as outlines [S15206].
- Material 2: bold geometric icons, stroke 2 dp, 1.5 dp only where a
  complex form needs it; touch target 48 dp around a 24 dp icon
  [S15200].
- Favicons: SVG favicons work in all modern browsers and can follow
  light or dark mode [S15210][S17300]. Google Search's own page lists BMP, GIF,
  ICO, PNG, JPEG, PPM and TIFF, not SVG, wants a square of at least
  8 px and advises more than 48 px, one icon per hostname, a stable
  URL, and promises no display [S17300] (read 14 Dec 2026). Keep the
  six-file set above for the rest [S3].
- Logomark alone suits avatars; a logotype is its own fixed form
  [S15203].

## Size ladder, by the sheet

Rank every placement by size and by views. Build the ladder from the
top: full lockup, compact lockup, mark alone, small mark (16 to 32 px),
one-colour. Each rung is a drawn master. Stop adding rungs when two
neighbouring rungs look the same at their sizes [judgment].

## Traps

- One favicon for every dark and light tab: use a dark-mode rule in the
  SVG or a mark that has contrast on both.
- Text in an app icon: unreadable at 29 px and not localised [S15206].
- A mark drawn at 1000 px and judged at 1000 px.

## Choosing

- Separate small master: fits any mark with a detail under 1 per cent
  of its height. Near alternative, scale the master: why not, strokes
  and gaps vanish.
- Compact lockup: fits names over about 14 characters or two scripts.
  Mark alone: fits a mark already known; not a new brand.
- Layered app icon with a mono layer: fits a client with an app. Not
  for a site-only client; ship the favicon set.
- Vector only above A3: fits signage and livery; a bitmap is for the
  screen.
