# site-editor

A live settings editor for the effects in `site-shaders` and for their
demo page sections. Pick an effect, move the sliders and colours, see
the canvas change at once, press Copy export.

## Use

    pnpm --filter @payroll/marketing-site-editor start [port]

Open `http://127.0.0.1:4173/?preset=orb&lang=en`. `lang=ar` gives the
Arabic (right to left) panel; `section=1` edits the effect as a page
section (headline, lead, layout, dark or light).

## How it works

- `marketingEditorSchema(name, section?)` derives the controls from
  the preset: colour slots from its demo colours, a scroll-rate control
  only where the shader reads `u_scroll`, pointer controls only where it
  reads `u_mouse`, a card-picture toggle only where it has an atlas.
  Each control says if it goes into the export or only shapes the
  preview.
- The export button calls `marketingExportEffect` (a section: the demo
  page builder) with the settings and shows and copies the result.
- Settings from outside pass `marketingEditorNormalise`: unknown keys
  and wrong types throw, numbers are clamped.
- The panel uses the palette in `docs/briefs/site-v3-client` and the
  wordmark beside it, read at serve time. It works at 390 and 1440
  wide, by keyboard, with 44 px targets, in English and Arabic.

`site-shaders` is read only here. No paid model is called.

## Limits

The preview uses the shader's own uniforms but not the export runtime's
frame budget, so it can run slower than the exported snippet on a weak
device. Section export is the full demo page and carries colours,
words, layout and mode; the scroll-rate and sharpness controls are
preview only there.
