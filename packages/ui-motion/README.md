# @payroll/marketing-ui-motion

Motion UI pieces for client pages: three loaders, an AI thinking state,
an assistant pill, an orb, a glow card and animated chart bars.

- Plain HTML and CSS. No script, no dependency, safe to paste into a page.
- English and Arabic. Arabic sets `dir="rtl"`; slides and spins flip.
- Motion is `transform` and `opacity` only (a test reads every keyframe).
- Written styles are the END state. Under `prefers-reduced-motion`, or with
  the `still` option, the animation is off and the finished picture shows.
- A custom label is escaped; an accent colour must be a plain CSS colour.

```ts
import { uiMotionPiece, uiMotionPage } from "@payroll/marketing-ui-motion";

const p = uiMotionPiece("thinking", { lang: "ar" });
// p.html, p.css, p.animates
const page = uiMotionPage(["orb", "chart-bars"], { lang: "en" });
```

Options: `lang`, `label`, `accent`, `values` and `names` (chart bars, values
0 to 100, clamped), `still`. Numbers use the UAE locale (`en-AE`, `ar-AE`).

Checks: `pnpm --filter @payroll/marketing-ui-motion test` (unit and Chromium)
and `... live` for the capture run (`lab/cap-map/web-a/cap-ui-motion/`).
