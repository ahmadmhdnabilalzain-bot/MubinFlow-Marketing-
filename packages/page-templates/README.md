# page-templates

38 original page templates for UAE businesses, drawn in code: landing
pages, SaaS, commerce and AI pages, four dashboards, five phone screens,
a design-system sheet and 18 single sections (heroes, bento grids,
testimonials, pricing, forms, footers). Every one works in English and
Arabic (right to left), in light and dark. No picture, font or script is
loaded from the network. Licence: CC0 (made by MubinFlow).

```ts
import { marketingTemplateRender, marketingTemplateExport,
  marketingTemplateControls } from "@payroll/marketing-page-templates";

const { html } = marketingTemplateRender("clinic-calm",
  { preview: true, settings: { lang: "ar", accent: "#0a6e5c" },
    copy: { brand: "..." } });
const files = marketingTemplateExport("saas-ops",
  { site: { form } }); // index.html + 3
```

## Controls

`marketingTemplateControls(id)`: colours (text, page, accent, cards),
corner radius 0-32, spacing 0.75-1.5, motion 0-1, dark, language, plus a
block's own (the feature grid has columns 2-4). `marketingNormalise`
clamps ranges and throws on unknown keys, wrong types, bad colours.
Text and page colours that do not reach 4.5:1 throw.

## Forms

A contact block needs `site.form`, a `FormSpec` from `site-forms` with the
address the page posts to. Without it the render refuses. The page posts
what `createFormHandler(spec, doors).submit` reads (URL encoded), shows
"sent" only after an answer with `ok: true`, and otherwise keeps the
typed words and says it failed. A booking form works the same way. With
`preview: true` and no spec, the form says it is a preview when pressed
and sends nothing.

## Behaviour

Reveal on scroll, tab buttons and forms only; reduced motion turns both off;
motion 0 turns the page still. Words are replaceable (`copy`) and are
escaped.

## Not here yet

React or Vite project exports (the download is a single HTML file plus
settings), photographs, and the 3D, video and imagery rows of the
catalogue (props and image-fx units).

## Checks

`pnpm --filter @payroll/marketing-page-templates test` (rules; a
Chromium run of every template, both languages, 1280 and 390 wide),
`pnpm --filter @payroll/marketing-page-templates live` (covers and facts
to `lab/w-gap-templates/`).
