# The new look, as set on the client home

For the later restyle of the other pages, if the owner likes this one.
Values are in `apps/web/src/styles/home-look.css`.

## The idea

The client's month is the page: one piece leads at real size, the rest
follow smaller in day order, and a narrow column says whose month it is,
what waits, and how one figure moves.

## Grid

- Desktop: up to 88rem; lead piece (at most 30rem high) beside a 22rem
  column; below, a justified row of 10rem high pieces.
- Phone: lead first, then the column, then rows of 9.5rem.

## Surfaces

- Dark by default: ground #0c0e13, text #ededef, quiet #8a8f98.
- Light (`data-theme="light"`) uses the app's light values.
- 0.5px lit hairline on pictures, soft tinted shadow, 2.5% still grain,
  a low glow from the leading picture.
- Yellow only as a dot (what waits) and the current progress stage.

## Type

| Use | Phone / desktop |
|---|---|
| Month | 2.25 / 3.25rem, -0.035em, line 1.06 (Arabic: 0, 1.4) |
| Business name | 0.7 of the month, quiet |
| Waiting line | 1.25rem semibold |
| Figure | 2.25rem, tabular |

## Movement

Pieces rise 6px in 280ms, 25ms apart in reading order. Hover scales a
picture 1.02 over 220ms. Lower sections rise as they scroll in. All of
it stops for people who ask for less movement.

## Studies (`skills/taste/library/websites/`)

`factura.md` (exact product evidence, one frame that gathers the ask),
`ventra-marketing.md` (small tags that add a fact), `content-software.md`
(a mark that guides a skimmer), `autopilot.md` (one action, restraint).

## Retaking the screens

From `apps/web`:
`npx tsx scripts/showcase/capture.ts <out-folder> [world...]`
A picture missing from `scripts/showcase/art/` shows as a plain plate.

## Added with the viewer

- A press opens the picture full screen: arrows, swipe, Escape; a film
  has its own glass bar.
- One grid: the month row ends where the leading piece ends; the figure
  with its line sits beside the row.
- Waiting is said once beside the month; pieces carry a yellow dot.
