# Example (fictional): Al Noor Majlis, AR for sofas

Verified: 2026-12-14. Al Noor Majlis is an invented Sharjah furniture
maker; its figures are invented and shown to teach the method.

Brief: "Customers ask if a corner sofa fits their majlis. Let them see
it in the room from the product page." 40 products, mostly phones.

- Technique: model-viewer with `ar`, `ar-scale="fixed"` (sold by
  size), floor placement. Why not R3F: one object, no configuration.
  Why not a 360 photo set: it cannot show fit in the room.
- Assets: one GLB per sofa in metres, origin at the base centre, under
  the pack's GLB budget; no `ios-src` since there is no animation.
- Page: a poster image first; `model-viewer.min.js` (289,766 bytes
  gzip) loads when the block nears the viewport; the AR button is
  the element's own and hidden where AR is not possible.
- Fallback: desktop and non-AR phones show the 3D viewer with orbit.
- Test: desktop render and console clean (run); a 1 m cube check on
  one iPhone and one ARCore phone (not run here; listed for the
  client's staff to do). Arabic page mirrored, button label in Arabic.
- Result to report: what ran, what did not, the weight, the fallback.

Near options rejected: a native app (cost, install), a paid AR SaaS
(a new paid service needs the owner; recurring fee).

## Choosing

- **model-viewer with AR, R3F, or a 360 photo set**: model-viewer for
  one object that a visitor should see in their room; R3F only when
  the page is itself 3D or the product is configured; photos when fit
  in the room is not the question.
- **Native app, or the web**: the web; no install, no store fee.
- **Does not fit**: a desktop-heavy audience; read the analytics
  first.
